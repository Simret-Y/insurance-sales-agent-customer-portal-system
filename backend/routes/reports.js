import express from "express";
import Policy from "../models/Policy.js";
import Claim from "../models/Claim.js";
import Payment from "../models/Payment.js";
import User from "../models/User.js";
import Commission from "../models/Commission.js";
import LoyaltyProgram from "../models/LoyaltyProgram.js";
import Publication from "../models/Publication.js";
import { authMiddleware, roleMiddleware } from "../middleware/auth.js";
import PDFDocument from "pdfkit";
import ExcelJS from "exceljs";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import mongoose from "mongoose";
import moment from "moment";

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure directories exist
const reportDir = path.join(path.dirname(__dirname), "uploads", "reports");
const pubDir = path.join(path.dirname(__dirname), "uploads", "publications");

[reportDir, pubDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Multer Config for Publications
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, pubDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
    fileFilter: (req, file, cb) => {
        if (file.mimetype === "application/pdf") {
            cb(null, true);
        } else {
            cb(new Error("Only PDF files are allowed!"));
        }
    }
});

// Middleware: Authenticated users can access GET routes, but only admins for others
router.use(authMiddleware);

// --- Public/Shared Routes (For all authenticated users) ---

// Get Financial Statistics Summary (Finance Manager Overview)
router.get("/stats-summary", roleMiddleware(["admin", "manager", "supervisor", "finance_manager"]), async (req, res) => {
    try {
        const now = new Date();
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

        const [
            currentGWP,
            lastMonthGWP,
            currentClaims,
            totalActivePolicies,
            newPoliciesMonthly,
            pendingClaimsAgg,
            pendingCommissionsAgg,
            pendingReferralsAgg,
            pendingPoliciesCount,
            totalPremiumCollectedAgg,
            totalClaimsPaidAgg,
            totalCommissionPaidAgg,
            internalNoteDoc
        ] = await Promise.all([
            // Monthly GWP
            Payment.aggregate([
                { $match: { status: "completed", paymentType: "premium", paymentDate: { $gte: firstDayOfMonth } } },
                { $group: { _id: null, total: { $sum: "$amount" } } }
            ]),
            Payment.aggregate([
                { $match: { status: "completed", paymentType: "premium", paymentDate: { $gte: lastMonthStart, $lte: lastMonthEnd } } },
                { $group: { _id: null, total: { $sum: "$amount" } } }
            ]),
            // Claims Paid this month
            Payment.aggregate([
                { $match: { status: "completed", paymentType: "claim", paymentDate: { $gte: firstDayOfMonth } } },
                { $group: { _id: null, total: { $sum: "$amount" } } }
            ]),
            Policy.countDocuments({ status: "active" }),
            Policy.countDocuments({ status: "active", createdAt: { $gte: firstDayOfMonth } }),
            // Pending Claims (Approved but not paid) - SUM and COUNT
            Claim.aggregate([
                {
                    $match: {
                        status: "approved",
                        paymentStatus: { $ne: "payment_made" },
                        ...(req.user.role === 'finance_manager' ? { assignedTo: req.user._id } : {})
                    }
                },
                { $group: { _id: null, count: { $sum: 1 }, total: { $sum: "$approvedAmount" } } }
            ]),
            // Pending Commissions (Requested Payout) - SUM and COUNT
            Commission.aggregate([
                {
                    $match: {
                        status: "requested_payout",
                        ...(req.user.role === 'finance_manager' ? { assignedTo: req.user._id } : {})
                    }
                },
                { $group: { _id: null, count: { $sum: 1 }, total: { $sum: "$amount" } } }
            ]),
            // Pending Referrals (Requested Payout) - SUM and COUNT (assuming 100 ETB reward)
            LoyaltyProgram.aggregate([
                { $unwind: "$referrals" },
                {
                    $match: {
                        "referrals.status": "requested_payout",
                        ...(req.user.role === 'finance_manager' ? { assignedTo: req.user._id } : {})
                    }
                },
                { $group: { _id: null, count: { $sum: 1 }, total: { $sum: 100 } } }
            ]),
            Policy.countDocuments({
                subStatus: "payment_verification",
                ...(req.user.role === 'finance_manager' ? { assignedTo: req.user._id } : {})
            }),
            // TOTALS for Liquidity Summary
            Payment.aggregate([
                { $match: { status: "completed", paymentType: "premium" } },
                { $group: { _id: null, total: { $sum: "$amount" } } }
            ]),
            Payment.aggregate([
                { $match: { status: "completed", paymentType: "claim" } },
                { $group: { _id: null, total: { $sum: "$amount" } } }
            ]),
            Payment.aggregate([
                { $match: { status: "completed", paymentType: "commission" } },
                { $group: { _id: null, total: { $sum: "$amount" } } }
            ]),
            mongoose.model("SystemConfig").findOne({ key: "finance_internal_note" })
        ]);

        const currGWPVal = currentGWP[0]?.total || 0;
        const prevGWPVal = lastMonthGWP[0]?.total || 0;
        const trend = currGWPVal >= prevGWPVal ? 'up' : 'down';
        const growth = prevGWPVal === 0 ? '100%' : `${(((currGWPVal - prevGWPVal) / prevGWPVal) * 100).toFixed(1)}%`;

        const totalPremiumCollected = totalPremiumCollectedAgg[0]?.total || 0;
        const totalClaimsPaid = totalClaimsPaidAgg[0]?.total || 0;
        const totalCommissionPaid = totalCommissionPaidAgg[0]?.total || 0;

        const pendingClaimsTotal = pendingClaimsAgg[0]?.total || 0;
        const pendingCommissionsTotal = pendingCommissionsAgg[0]?.total || 0;
        const pendingReferralsTotal = pendingReferralsAgg[0]?.total || 0;

        const totalPendingSettlements = pendingClaimsTotal + pendingCommissionsTotal + pendingReferralsTotal;

        // Calculate Claims Settled (approved claims in current month)
        const settledClaims = await Claim.countDocuments({
            status: { $in: ["approved", "paid"] },
            updatedAt: { $gte: firstDayOfMonth }
        });

        const totalClaimsThisMonth = await Claim.countDocuments({
            createdAt: { $gte: firstDayOfMonth }
        });

        const settlementRate = totalClaimsThisMonth === 0 ? '0%' : `${((settledClaims / totalClaimsThisMonth) * 100).toFixed(1)}%`;

        res.json({
            gwpGrowth: {
                value: growth,
                trend: trend,
                raw: currGWPVal
            },
            lossRatio: {
                value: currGWPVal === 0 ? '0%' : `${((currentClaims[0]?.total || 0) / currGWPVal * 100).toFixed(1)}%`,
                trend: 'down',
                raw: currentClaims[0]?.total || 0
            },
            newPolicies: {
                value: newPoliciesMonthly,
                totalActive: totalActivePolicies
            },
            claimsSettled: {
                value: settlementRate,
                trend: 'up',
                raw: settledClaims
            },
            pendingActions: {
                claims: pendingClaimsAgg[0]?.count || 0,
                commissions: pendingCommissionsAgg[0]?.count || 0,
                referrals: pendingReferralsAgg[0]?.count || 0,
                policies: pendingPoliciesCount,
                total: (pendingClaimsAgg[0]?.count || 0) + (pendingCommissionsAgg[0]?.count || 0) + (pendingReferralsAgg[0]?.count || 0) + pendingPoliciesCount
            },
            liquidity: {
                totalPremiumCollected,
                totalClaimsPaid,
                pendingSettlements: totalPendingSettlements,
                netSurplus: totalPremiumCollected - totalClaimsPaid - totalCommissionPaid
            },
            internalNote: internalNoteDoc?.value || "End of month reconciliation starts on the 28th. Ensure all commission payouts are processed by then."
        });
    } catch (error) {
        res.status(500).json({ message: "Error fetching financial stats" });
    }
});

// Get Revenue Chart Data (GWP Trend)
router.get("/revenue-chart", roleMiddleware(["admin", "manager", "supervisor", "finance_manager"]), async (req, res) => {
    try {
        const sixMonthsAgo = moment().subtract(6, 'months').startOf('month').toDate();
        const data = await Payment.aggregate([
            { $match: { status: "completed", paymentDate: { $gte: sixMonthsAgo } } },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m", date: "$paymentDate" } },
                    premium: { $sum: "$amount" }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        const formatted = data.map(d => ({
            month: moment(d._id).format('MMM'),
            premium: parseFloat((d.premium / 1000).toFixed(1)) // In thousands for display
        }));

        res.json(formatted);
    } catch (error) {
        res.status(500).json({ message: "Error fetching revenue chart" });
    }
});

// Get Claims Distribution by Business Line
router.get("/claims-distribution", roleMiddleware(["admin", "manager", "supervisor", "finance_manager"]), async (req, res) => {
    try {
        const data = await Claim.aggregate([
            { $group: { _id: "$incidentCategory", count: { $sum: 1 } } }
        ]);

        const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
        const formatted = data.map((d, i) => ({
            name: d._id ? (d._id.charAt(0).toUpperCase() + d._id.slice(1)) : 'General',
            value: d.count,
            color: colors[i % colors.length]
        }));

        res.json(formatted || []);
    } catch (error) {
        console.error("Distribution error:", error);
        res.status(500).json({ message: "Error fetching claims distribution" });
    }
});

// Get All Publications
router.get("/publications", async (req, res) => {
    try {
        const publications = await Publication.find().sort({ createdAt: -1 });
        res.json(publications);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch publications" });
    }
});

// Download Publication
router.get("/publications/:id/download", async (req, res) => {
    try {
        const pub = await Publication.findById(req.params.id);
        if (!pub) return res.status(404).json({ message: "Publication not found" });

        const filePath = path.join(pubDir, pub.filename);
        if (fs.existsSync(filePath)) {
            res.download(filePath, pub.originalName);
        } else {
            res.status(404).json({ message: "File not found on server" });
        }
    } catch (error) {
        res.status(500).json({ message: "Download failed" });
    }
});

// --- Admin Restricted Routes ---

// Dashboard Summary Stats
router.get("/dashboard-summary", roleMiddleware(["admin", "agent", "claim_officer", "underwriter", "supervisor", "manager"]), async (req, res) => {
    try {
        const [
            usersCount,
            revenueTotal,
            activePolicies,
            pendingClaims
        ] = await Promise.all([
            User.countDocuments({ role: "customer" }),
            Payment.aggregate([
                { $match: { status: "completed" } },
                { $group: { _id: null, total: { $sum: "$amount" } } }
            ]),
            Policy.countDocuments({ status: "active" }),
            Claim.countDocuments({ status: "submitted" })
        ]);

        res.json({
            users: usersCount,
            revenue: revenueTotal[0]?.total || 0,
            policies: activePolicies,
            pendingClaims
        });
    } catch (error) {
        res.status(500).json({ message: "Stats error", error: error.message });
    }
});

// Upload New Publication (Admin Only)
router.post("/upload", roleMiddleware(["admin"]), upload.single("file"), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: "No file uploaded" });

        const { title, description } = req.body;

        const newPub = new Publication({
            title,
            description,
            filename: req.file.filename,
            originalName: req.file.originalname,
            size: req.file.size,
            mimeType: req.file.mimetype,
            uploadedBy: req.user._id
        });

        await newPub.save();
        res.status(201).json({ success: true, message: "Publication uploaded successfully", publication: newPub });
    } catch (error) {
        console.error("Upload Error:", error);
        res.status(500).json({ message: "Upload failed", error: error.message });
    }
});

// Delete Publication (Admin Only)
router.delete("/publications/:id", roleMiddleware(["admin"]), async (req, res) => {
    try {
        const pub = await Publication.findById(req.params.id);
        if (!pub) return res.status(404).json({ message: "Publication not found" });

        // Delete physical file
        const filePath = path.join(pubDir, pub.filename);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        // Delete from DB
        await Publication.findByIdAndDelete(req.params.id);

        res.json({ success: true, message: "Publication deleted successfully" });
    } catch (error) {
        console.error("Delete Error:", error);
        res.status(500).json({ message: "Failed to delete publication", error: error.message });
    }
});

// Revenue Chart Data (Last 6 Months)
router.get("/revenue-chart", roleMiddleware(["admin", "agent", "claim_officer", "underwriter", "supervisor", "manager"]), async (req, res) => {
    try {
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
        sixMonthsAgo.setDate(1); // Start from beginning of month

        const revenue = await Payment.aggregate([
            {
                $match: {
                    status: "completed",
                    createdAt: { $gte: sixMonthsAgo }
                }
            },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
                    total: { $sum: "$amount" }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // Format for frontend
        const months = [];
        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            const key = d.toISOString().slice(0, 7); // YYYY-MM
            const monthName = d.toLocaleString('default', { month: 'short' });

            const found = revenue.find(r => r._id === key);
            months.push({
                month: monthName,
                premium: found ? (found.total / 1000000).toFixed(2) : 0, // In Millions
                fullAmount: found ? found.total : 0
            });
        }

        res.json(months);
    } catch (error) {
        res.status(500).json({ message: "Chart error", error: error.message });
    }
});

// Policy Distribution
router.get("/policy-distribution", roleMiddleware(["admin", "agent", "claim_officer", "underwriter", "supervisor", "manager"]), async (req, res) => {
    try {
        const distribution = await Policy.aggregate([
            {
                $group: {
                    _id: "$lineOfBusiness",
                    count: { $sum: 1 }
                }
            }
        ]);

        const formatted = distribution.map(d => ({
            name: d._id || "Other",
            value: d.count
        }));

        res.json(formatted);
    } catch (error) {
        res.status(500).json({ message: "Distribution error", error: error.message });
    }
});

// Claims Distribution
router.get("/claims-distribution", roleMiddleware(["admin", "agent", "claim_officer", "underwriter", "supervisor", "manager"]), async (req, res) => {
    try {
        const distribution = await Claim.aggregate([
            {
                $group: {
                    _id: "$incidentCategory", // or typeOfLoss
                    count: { $sum: 1 }
                }
            }
        ]);

        // Colors mapping helper (simple rotation)
        const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

        const formatted = distribution.map((d, index) => ({
            name: d._id ? d._id.charAt(0).toUpperCase() + d._id.slice(1).replace('_', ' ') : "Other",
            value: d.count,
            color: colors[index % colors.length]
        }));

        res.json(formatted);
    } catch (error) {
        res.status(500).json({ message: "Claims distribution error", error: error.message });
    }
});

// Detailed Stats Summary
// Duplicate stats-summary removed to consolidate logic. Use the primary endpoint at the top of this file.


// Financial Management Logs (For Admin Oversight)
router.get("/financial-logs", roleMiddleware(["admin", "manager", "supervisor", "finance_manager"]), async (req, res) => {
    try {
        const logs = await Payment.find({
            $or: [
                { paymentType: { $in: ['claim', 'commission', 'reward', 'premium'] } },
                { reconciled: true }
            ]
        })
            .populate("userId", "fullName role")
            .populate("processedBy", "fullName role")
            .populate("reconciledBy", "fullName role")
            .sort({ updatedAt: -1 })
            .limit(30)
            .lean();

        const formattedLogs = logs.map(log => {
            let action = log.reconciled ? "Reconciled Payment" : `Processed ${log.paymentType} Payout`;
            if (log.paymentType === 'premium') action = "Premium Received & Verified";

            return {
                id: log._id,
                action,
                amount: log.amount,
                manager: log.reconciledBy?.fullName || log.processedBy?.fullName || "System/Gateway",
                recipient: log.userId?.fullName || "External Account",
                recipientRole: log.userId?.role || "external",
                date: log.updatedAt,
                type: log.paymentType,
                reference: log.transactionId
            };
        });

        res.json({ success: true, logs: formattedLogs });
    } catch (error) {
        res.status(500).json({ message: "Error fetching logs" });
    }
});

// Generic Report Generation (Functional Implementation)
router.get("/generate/:id", roleMiddleware(["admin", "agent", "claim_officer", "underwriter", "supervisor", "manager"]), async (req, res) => {
    try {
        const { id } = req.params;
        const { format } = req.query;

        let data = [];
        let title = "Tsehay Insurance Report";
        let headers = [];

        // 1. Data Retrieval
        switch (id) {
            case 'policy_summary':
                data = await Policy.find().populate("customerId", "fullName email phone").lean();
                title = "Policy Summary Report";
                headers = ["Policy Number", "Customer", "Product", "Status", "Sum Insured", "Premium", "Expiry"];
                break;
            case 'claims_report':
                data = await Claim.find().populate("customerId", "fullName email").lean();
                title = "Claims Analysis Report";
                headers = ["Claim Number", "Customer", "Loss Type", "Status", "Amount", "Date Filed"];
                break;
            case 'financial_report':
                data = await Payment.find().populate("customerId", "fullName").lean();
                title = "Financial Performance Report";
                headers = ["Transaction ID", "Customer", "Amount", "Method", "Status", "Date"];
                break;
            case 'agent_performance':
                data = await User.find({ role: 'agent' }).lean();
                title = "Agent Performance Report";
                headers = ["Name", "Email", "Phone", "Status", "Joined Date"];
                break;
            case 'customer_analytics':
                data = await User.find({ role: 'customer' }).sort({ createdAt: -1 }).limit(100).lean();
                title = "Customer Analytics Report";
                headers = ["Name", "Email", "Phone", "Status", "Joined Date"];
                break;
            case 'risk_assessment':
                // Focus on high value policies or specific risks
                data = await Policy.find({ sumInsured: { $gt: 1000000 } }).populate("customerId", "fullName").lean();
                title = "High Exposure Risk Report";
                headers = ["Policy #", "Customer", "Product", "Coverage", "Exposure", "Status"];
                break;
            default:
                // Fallback for others - generic fetch or error
                return res.status(404).json({ message: "Report type not fully implemented yet." });
        }

        const filename = `${id}_${Date.now()}`;

        // 2. Format Handling
        if (format === 'pdf') {
            const doc = new PDFDocument({ margin: 30, size: 'A4' });
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename=${filename}.pdf`);
            doc.pipe(res);

            // Header
            doc.fontSize(20).text("TSEHAY INSURANCE S.C.", { align: 'center' });
            doc.fontSize(14).text(title, { align: 'center' });
            doc.moveDown();
            doc.fontSize(10).text(`Generated: ${new Date().toLocaleString()}`, { align: 'right' });
            doc.moveDown();

            // Draw Table
            let y = doc.y;
            doc.fontSize(10).font('Helvetica-Bold');

            // Simple Column spacing based on report types
            if (id === 'policy_summary' || id === 'risk_assessment') {
                doc.text("Policy #", 30, y);
                doc.text("Customer", 130, y);
                doc.text("Product", 250, y);
                doc.text("Status", 350, y);
                doc.text(id === 'risk_assessment' ? "Exposure" : "Premium", 450, y);
            } else if (id === 'claims_report') {
                doc.text("Claim #", 30, y);
                doc.text("Customer", 150, y);
                doc.text("Status", 300, y);
                doc.text("Amount", 400, y);
            } else {
                doc.text("Name/ID", 30, y);
                doc.text("Details", 200, y);
                doc.text("Status", 350, y);
                doc.text("Value", 450, y);
            }

            doc.moveDown();
            doc.font('Helvetica').fontSize(9);
            doc.moveTo(30, doc.y).lineTo(550, doc.y).stroke();
            doc.moveDown(0.5);

            data.forEach((item, index) => {
                if (doc.y > 700) doc.addPage();
                const currentY = doc.y;

                if (id === 'policy_summary' || id === 'risk_assessment') {
                    doc.text(item.policyNumber || 'N/A', 30, currentY);
                    doc.text(item.customerId?.fullName || 'N/A', 130, currentY);
                    doc.text(item.productName || 'N/A', 250, currentY);
                    doc.text(item.status || 'N/A', 350, currentY);
                    doc.text(id === 'risk_assessment'
                        ? (item.sumInsured || 0).toLocaleString()
                        : (item.premiumBreakdown?.totalPayable || 0).toLocaleString(), 450, currentY);
                } else if (id === 'claims_report') {
                    doc.text(item.claimNumber || 'N/A', 30, currentY);
                    doc.text(item.customerId?.fullName || 'N/A', 150, currentY);
                    doc.text(item.status || 'N/A', 300, currentY);
                    doc.text((item.estimatedLoss || 0).toLocaleString(), 400, currentY);
                } else if (id === 'financial_report') {
                    doc.text(item.transactionId || item._id.toString().slice(-8), 30, currentY);
                    doc.text(item.customerId?.fullName || 'N/A', 150, currentY);
                    doc.text(item.status || 'N/A', 300, currentY);
                    doc.text((item.amount || 0).toLocaleString(), 400, currentY);
                } else {
                    doc.text(item.fullName || item.name || 'N/A', 30, currentY);
                    doc.text(item.email || 'N/A', 200, currentY);
                    doc.text(item.role || item.status || 'N/A', 350, currentY);
                    doc.text(item.phone || 'N/A', 450, currentY);
                }
                doc.moveDown();
            });

            doc.end();
            return;
        }

        if (format === 'excel') {
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet(title);

            worksheet.addRow([title]);
            worksheet.addRow([`Generated: ${new Date().toLocaleString()}`]);
            worksheet.addRow([]); // Blank
            worksheet.addRow(headers);

            // Add Data
            data.forEach(item => {
                let row = [];
                if (id === 'policy_summary' || id === 'risk_assessment') {
                    row = [
                        item.policyNumber,
                        item.customerId?.fullName,
                        item.productName,
                        item.status,
                        item.sumInsured,
                        item.premiumBreakdown?.totalPayable,
                        item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : 'N/A'
                    ];
                } else if (id === 'claims_report') {
                    row = [
                        item.claimNumber,
                        item.customerId?.fullName,
                        item.typeOfLoss,
                        item.status,
                        item.estimatedLoss,
                        new Date(item.createdAt).toLocaleDateString()
                    ];
                } else if (id === 'financial_report') {
                    row = [
                        item.transactionId || item._id,
                        item.customerId?.fullName,
                        item.amount,
                        item.paymentMethod,
                        item.status,
                        new Date(item.createdAt).toLocaleDateString()
                    ];
                } else {
                    row = [
                        item.fullName,
                        item.email,
                        item.phone,
                        item.isActive ? 'Active' : 'Inactive',
                        new Date(item.createdAt).toLocaleDateString()
                    ];
                }
                worksheet.addRow(row);
            });

            // Styling
            worksheet.getRow(4).font = { bold: true };
            worksheet.getColumn(1).width = 20;
            worksheet.getColumn(2).width = 25;
            worksheet.getColumn(3).width = 20;

            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename=${filename}.xlsx`);

            await workbook.xlsx.write(res);
            res.end();
            return;
        }

    } catch (error) {
        console.error("Report Generation Error:", error);
        res.status(500).json({ message: "Failed to generate report", error: error.message });
    }
});

export default router;
