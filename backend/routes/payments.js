import express from "express";
import Payment from "../models/Payment.js";
import Policy from "../models/Policy.js";
import Claim from "../models/Claim.js";
import Commission from "../models/Commission.js";
import LoyaltyProgram from "../models/LoyaltyProgram.js";
import { authMiddleware, roleMiddleware } from "../middleware/auth.js";
import NotificationService from "../services/notificationService.js";
import moment from "moment";

const router = express.Router();

// Process Payment (Mock)
// Process Payment (Mock)
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { policyId, amount, paymentMethod, reference } = req.body;
        console.log(`[DEBUG] POST /payments - User: ${req.user.email}, Policy: ${policyId}, Method: ${paymentMethod}`);

        if (paymentMethod === 'fail_test') {
            return res.status(400).json({ message: "Payment declined by provider" });
        }

        const policy = await Policy.findById(policyId);
        if (!policy) return res.status(404).json({ message: "Policy not found" });

        const transactionId = `PAY-${new Date().getFullYear()}-${Math.floor(Math.random() * 899999999999 + 100000000000).toString()}`;

        // Map frontend method string to Backend Schema
        const methodMapping = {
            'mobile_money': { type: 'mobile_money', provider: 'Telebirr' },
            'bank_transfer': { type: 'bank_transfer', provider: 'CBE' },
            'credit_card': { type: 'credit_card', provider: 'Visa' }
        };

        const payment = new Payment({
            transactionId,
            policyId,
            userId: req.user._id,
            amount: parseFloat(amount),
            currency: 'ETB',
            paymentType: 'premium',
            paymentPurpose: policy.status === 'active' ? 'renewal' : 'new_policy',
            description: `Premium payment for ${policy.policyNumber}`,
            paymentMethod: methodMapping[paymentMethod] || { type: 'mobile_money', provider: 'M-Pesa' },
            paymentGateway: paymentMethod === 'bank_transfer' ? 'bank_transfer' : 'telebirr',
            status: "completed",
            paymentDate: new Date(),
            processedDate: new Date(),
            totalAmount: parseFloat(amount),
            metadata: {
                createdBy: req.user._id,
                source: 'web'
            }
        });

        await payment.save();

        // Update link in Policy Installments
        // Find first pending installment
        const pendingInstallment = policy.paymentPlan.installments.find(i => i.status === 'pending');

        if (pendingInstallment) {
            pendingInstallment.status = "paid";
            pendingInstallment.paymentRef = payment._id;
            // Validate amounts match in real app
        }

        // Activate policy if it was pending payment
        if (policy.status === "pending_payment" || policy.status === 'draft') {
            policy.status = "active";
            // Set inception if not set or if strictly based on payment
        }

        await policy.save({ validateBeforeSave: false });

        // Trigger Notifications
        await NotificationService.notifyPolicyActivation(policy, req.user);
        await NotificationService.notifyPaymentReceived(payment, policy);

        res.status(201).json({ success: true, payment, message: "Payment processed successfully" });

    } catch (error) {
        console.error("Payment Error", error);

        // Notify user about payment failure
        try {
            const { policyId, amount } = req.body;
            // Mock payment object for notification if it wasn't saved
            const mockPayment = { amount: amount || 0, _id: null };
            await NotificationService.notifyPaymentFailed(mockPayment, req.user, error.message);
        } catch (notifError) {
            console.error("Failed to send payment failure notification:", notifError);
        }

        res.status(500).json({ message: "Payment processing failed", error: error.message });
    }
});

// Get Upcoming Payments
router.get("/upcoming", authMiddleware, async (req, res) => {
    try {
        const policies = await Policy.find({
            customerId: req.user._id,
            status: { $in: ["active", "pending_payment"] }
        });

        const upcoming = [];
        policies.forEach(p => {
            p.paymentPlan.installments.forEach(inst => {
                if (inst.status === 'pending' && inst.dueDate <= new Date(Date.now() + 30 * 86400000)) {
                    upcoming.push({
                        ...inst.toObject(),
                        policyId: p._id,
                        policyNumber: p.policyNumber,
                        productName: p.productName
                    });
                }
            });
        });

        res.json({ success: true, payments: upcoming });
    } catch (error) {
        res.status(500).json({ message: "Error fetching upcoming payments" });
    }
});

// Get My Payments
router.get("/my-history", authMiddleware, async (req, res) => {
    try {
        const payments = await Payment.find({ userId: req.user._id }).sort({ createdAt: -1 });
        res.json({ success: true, payments });
    } catch (error) {
        res.status(500).json({ message: "Error fetching payments", error: error.message });
    }
});

// --- Admin/Management Routes ---

// Get all transactions (Paginated)
router.get("/transactions", authMiddleware, roleMiddleware(["admin", "manager", "supervisor", "finance_manager"]), async (req, res) => {
    try {
        const { limit = 20, page = 1, status, reconciled, paymentType } = req.query;
        const query = {};
        if (req.user.role === "finance_manager") {
            query.assignedTo = req.user._id;
        }
        if (status) query.status = status;
        if (reconciled !== undefined) query.reconciled = reconciled === 'true';
        if (paymentType) query.paymentType = paymentType;

        const transactions = await Payment.find(query)
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit))
            .populate("userId", "fullName email bankAccount paymentMethods")
            .populate("processedBy", "fullName role")
            .populate("reconciledBy", "fullName role")
            .populate("approvedByOfficerId", "fullName role") // Added this line
            .populate("auditTrail.userId", "fullName role")
            .lean();

        const total = await Payment.countDocuments(query);

        res.json({
            success: true,
            transactions,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Error fetching transactions", error: error.message });
    }
});

// Get Reconciliation Stats
router.get("/reconciliation/stats", authMiddleware, roleMiddleware(["admin", "manager", "supervisor", "finance_manager"]), async (req, res) => {
    try {
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

        const [paymentStats, pendingClaimsAgg, pendingCommissionsAgg, pendingReferralsAgg] = await Promise.all([
            Payment.aggregate([
                {
                    $facet: {
                        unreconciled: [
                            { $match: { reconciled: false, status: 'completed' } },
                            { $group: { _id: null, total: { $sum: "$amount" } } }
                        ],
                        recentCollections: [
                            { $match: { paymentDate: { $gte: twentyFourHoursAgo }, status: 'completed' } },
                            { $group: { _id: null, total: { $sum: "$amount" } } }
                        ]
                    }
                }
            ]),
            Claim.aggregate([
                { $match: { status: "approved", paymentStatus: { $ne: "payment_made" } } },
                { $group: { _id: null, total: { $sum: "$approvedAmount" } } }
            ]),
            Commission.aggregate([
                { $match: { status: "requested_payout" } },
                { $group: { _id: null, total: { $sum: "$amount" } } }
            ]),
            LoyaltyProgram.aggregate([
                { $unwind: "$referrals" },
                { $match: { "referrals.status": "requested_payout" } },
                { $group: { _id: null, total: { $sum: 100 } } }
            ])
        ]);

        const pendingPayoutsTotal = (pendingClaimsAgg[0]?.total || 0) +
            (pendingCommissionsAgg[0]?.total || 0) +
            (pendingReferralsAgg[0]?.total || 0);

        res.json({
            success: true,
            unreconciledAmount: paymentStats[0].unreconciled[0]?.total || 0,
            totalCollections: paymentStats[0].recentCollections[0]?.total || 0,
            pendingPayouts: pendingPayoutsTotal
        });
    } catch (error) {
        res.status(500).json({ message: "Error calculating reconciliation stats", error: error.message });
    }
});

// Run Daily Reconciliation
router.post("/reconcile-daily", authMiddleware, roleMiddleware(["admin", "manager", "supervisor", "finance_manager"]), async (req, res) => {
    try {
        const result = await Payment.updateMany(
            { reconciled: false, status: 'completed' },
            {
                $set: {
                    reconciled: true,
                    reconciledDate: new Date(),
                    reconciledBy: req.user._id,
                    reconciliationReference: `AUTO-REC-${moment().format('YYYYMMDD')}`
                }
            }
        );

        res.json({
            success: true,
            status: "success",
            message: `${result.modifiedCount} transactions reconciled`,
            count: result.modifiedCount
        });
    } catch (error) {
        res.status(500).json({ message: "Reconciliation failed", error: error.message });
    }
});

// Reconcile Individual Transaction
router.post("/reconcile/:id", authMiddleware, roleMiddleware(["admin", "manager", "supervisor", "finance_manager"]), async (req, res) => {
    try {
        const { id } = req.params;
        const { reference } = req.body;

        const payment = await Payment.findById(id);
        if (!payment) return res.status(404).json({ message: "Transaction not found" });

        payment.reconciled = true;
        payment.reconciledDate = new Date();
        payment.reconciledBy = req.user._id;
        payment.reconciliationReference = reference || `MANUAL-REC-${Date.now()}`;

        await payment.save();
        await payment.populate("reconciledBy", "fullName role");
        await payment.populate("processedBy", "fullName role");
        await payment.populate("auditTrail.userId", "fullName role");

        res.json({
            success: true,
            message: "Transaction reconciled successfully",
            payment
        });
    } catch (error) {
        res.status(500).json({ message: "Reconciliation failed", error: error.message });
    }
});

export default router;
