import express from "express";
import LoyaltyProgram from "../models/LoyaltyProgram.js";
import { authMiddleware, roleMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Get user loyalty info
router.get("/my-rewards", authMiddleware, async (req, res) => {
    try {
        let loyalty = await LoyaltyProgram.findOne({ userId: req.user._id });
        if (!loyalty) {
            loyalty = new LoyaltyProgram({ userId: req.user._id });
            await loyalty.save();
        }
        res.json({ success: true, loyalty });
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch loyalty info", error: error.message });
    }
});

// Refer a friend
router.post("/refer", authMiddleware, async (req, res) => {
    try {
        const { email } = req.body;

        let loyalty = await LoyaltyProgram.findOne({ userId: req.user._id });
        if (!loyalty) {
            loyalty = new LoyaltyProgram({ userId: req.user._id });
        }

        // Check if already referred by this user
        if (loyalty.referrals.some(r => r.email === email)) {
            return res.status(400).json({ message: "You have already referred this email" });
        }

        loyalty.referrals.push({ email, status: "pending" });

        // Award points for sending the referral
        loyalty.points += 50;
        loyalty.transactionHistory.push({
            points: 50,
            type: "earned",
            reason: `Sent invitation to ${email}`
        });

        await loyalty.save();
        res.json({ success: true, message: "Referral invitation sent!", loyalty });
    } catch (error) {
        res.status(500).json({ message: "Referral failed", error: error.message });
    }
});

// Redeem points
router.post("/redeem", authMiddleware, async (req, res) => {
    try {
        const { rewardId, pointsCost } = req.body;
        const loyalty = await LoyaltyProgram.findOne({ userId: req.user._id });

        if (loyalty.points < pointsCost) {
            return res.status(400).json({ message: "Insufficient points" });
        }

        loyalty.points -= pointsCost;
        loyalty.transactionHistory.push({
            points: -pointsCost,
            type: "redeemed",
            reason: `Redeemed reward: ${rewardId}`
        });

        loyalty.activeRewards.push({
            rewardId,
            name: `Discount Coupon ${rewardId}`,
            expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        });

        await loyalty.save();
        res.json({ success: true, loyalty });
    } catch (error) {
        res.status(500).json({ message: "Redemption failed", error: error.message });
    }
});

// Request Referral Payout (Customer)
router.post("/refer/request-payout", authMiddleware, async (req, res) => {
    try {
        const User = mongoose.model("User");
        const loyalty = await LoyaltyProgram.findOne({ userId: req.user._id });
        if (!loyalty) return res.status(404).json({ message: "Loyalty account not found" });

        const user = await User.findById(req.user._id);
        if (!user.bankAccount?.accountNumber) {
            return res.status(400).json({ message: "Please add your bank account details in settings before requesting payout" });
        }

        const pendingReferrals = loyalty.referrals.filter(r => r.status === 'policy_purchased');
        const count = pendingReferrals.length;
        const totalAmount = count * 100; // ETB 100 per referral

        if (totalAmount < 100) {
            return res.status(400).json({ message: "Minimum payout is ETB 100. No eligible referrals found." });
        }

        // Mark as requested
        pendingReferrals.forEach(r => {
            r.status = 'requested_payout';
        });

        await loyalty.save();
        res.json({ success: true, message: `Payout request for ETB ${totalAmount} submitted.` });
    } catch (error) {
        res.status(500).json({ message: "Request failed", error: error.message });
    }
});

// Get all pending referral payouts (Finance Manager)
router.get("/all-payouts", authMiddleware, roleMiddleware(["admin", "finance_manager"]), async (req, res) => {
    try {
        const payouts = await LoyaltyProgram.find({ "referrals.status": "requested_payout" })
            .populate("userId", "fullName email phone bankAccount")
            .lean();

        // Flatten for UI
        const flattened = [];
        payouts.forEach(lp => {
            lp.referrals.forEach(ref => {
                if (ref.status === "requested_payout") {
                    flattened.push({
                        _id: ref._id,
                        userId: lp.userId,
                        email: ref.email,
                        date: ref.date,
                        status: ref.status,
                        loyaltyId: lp._id
                    });
                }
            });
        });

        res.json({ success: true, payouts: flattened });
    } catch (error) {
        res.status(500).json({ message: "Error fetching payouts" });
    }
});

// Process Referral Payout
router.post("/payout/:id", authMiddleware, roleMiddleware(["admin", "finance_manager"]), async (req, res) => {
    try {
        const { payoutReference, amount } = req.body;
        const loyalty = await LoyaltyProgram.findOne({ "referrals._id": req.params.id });
        if (!loyalty) return res.status(404).json({ message: "Referral not found" });

        const referral = loyalty.referrals.id(req.params.id);
        referral.status = "paid"; // Transition to paid
        referral.payoutReference = payoutReference;
        referral.paidAt = new Date();

        // Also award some points for being nice
        loyalty.points += 20;
        loyalty.transactionHistory.push({
            points: 20,
            type: "earned",
            reason: `Referral payout processed for ${referral.email}`
        });

        await loyalty.save();

        // Create Payment Record
        const Payment = mongoose.model("Payment");
        const payout = new Payment({
            userId: loyalty.userId,
            amount: amount,
            status: "completed",
            paymentType: "reward",
            paymentMethod: { type: 'bank_transfer', provider: 'Manual' },
            transactionId: payoutReference,
            description: `Referral commission payout for inviting ${referral.email}`,
            processedBy: req.user._id,
            reconciled: true,
            reconciledBy: req.user._id,
            reconciledDate: new Date()
        });
        await payout.save();

        // Notify User
        try {
            const NotificationService = (await import("../services/notificationService.js")).default;
            await NotificationService.send(loyalty.userId, 'success', {
                title: "Referral Reward Paid!",
                message: `Your reward of ETB ${amount.toLocaleString()} for referring ${referral.email} has been paid. Ref: ${payoutReference}`,
                link: '/dashboard'
            });
        } catch (err) { console.error("Reward payout notification failed", err); }

        res.json({ success: true, message: "Payout successful" });
    } catch (error) {
        res.status(500).json({ message: "Payout failed", error: error.message });
    }
});

export default router;
