import express from "express";
import { authMiddleware, roleMiddleware } from "../middleware/auth.js";
import Policy from "../models/Policy.js";
import Claim from "../models/Claim.js";
import Payment from "../models/Payment.js";
import User from "../models/User.js";

const router = express.Router();

// Middleware: Admin only for dashboard analytics
/**
 * @route GET /api/analytics/dashboard
 * @desc Get comprehensive dashboard analytics
 */
router.get("/dashboard", authMiddleware, roleMiddleware(["admin"]), async (req, res) => {
    try {
        const { period = '30d' } = req.query;
        const days = parseInt(period) || 30;
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const [
            revenueTrend,
            policyDistribution,
            claimStatus,
            totalPolicies,
            activePolicies,
            totalUsers,
            geoDistribution,
            riskAnalysis
        ] = await Promise.all([
            // Revenue Trend (Grouped by Date)
            Payment.aggregate([
                { $match: { status: "completed", createdAt: { $gte: startDate } } },
                {
                    $group: {
                        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                        value: { $sum: "$amount" }
                    }
                },
                { $sort: { "_id": 1 } },
                { $project: { name: "$_id", value: 1, _id: 0 } }
            ]),
            // Policy Distribution (Grouped by Type/Product)
            Policy.aggregate([
                { $group: { _id: "$productName", value: { $sum: 1 } } },
                { $project: { name: "$_id", value: 1, _id: 0 } }
            ]),
            // Claim Status (Grouped by Status)
            Claim.aggregate([
                { $group: { _id: "$status", value: { $sum: 1 } } },
                { $project: { name: "$_id", value: 1, _id: 0 } }
            ]),
            Policy.countDocuments(),
            Policy.countDocuments({ status: 'active' }),
            User.countDocuments({ role: 'customer' }),
            // Geographic Distribution (By City)
            User.aggregate([
                { $match: { role: "customer", "address.city": { $exists: true, $ne: "" } } },
                { $group: { _id: "$address.city", value: { $sum: 1 } } },
                { $project: { name: "$_id", value: 1, _id: 0 } },
                { $sort: { value: -1 } },
                { $limit: 10 }
            ]),
            // Risk Analysis (By Policy Risk Grade)
            Policy.aggregate([
                { $group: { _id: "$riskAssessment.riskGrade", value: { $sum: 1 } } },
                { $project: { name: "$_id", value: 1, _id: 0 } }
            ])
        ]);

        const retentionRate = totalPolicies > 0 ? ((activePolicies / totalPolicies) * 100).toFixed(1) : 0;

        res.json({
            success: true,
            metrics: {
                retentionRate: `${retentionRate}%`,
                satisfaction: '94%', // Placeholder
                processingTime: '2.3 days', // Placeholder
                activeCustomers: totalUsers
            },
            charts: {
                revenueTrend: revenueTrend.length > 0 ? revenueTrend : [{ name: 'N/A', value: 0 }],
                policyDistribution: policyDistribution.length > 0 ? policyDistribution : [{ name: 'None', value: 0 }],
                claimStatus: claimStatus.length > 0 ? claimStatus : [{ name: 'None', value: 0 }],
                geoDistribution: geoDistribution.length > 0 ? geoDistribution : [{ name: 'Addis Ababa', value: 100 }], // Fallback for UI if empty
                riskAnalysis: riskAnalysis.length > 0 ? riskAnalysis : [
                    { name: 'low', value: 10 },
                    { name: 'medium', value: 5 },
                    { name: 'high', value: 2 }
                ]
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Analytics error", error: error.message });
    }
});

import LoyaltyProgram from "../models/LoyaltyProgram.js";

// ... existing code ...

/**
 * @route GET /api/analytics/my-behavior
 * @desc Get AI-driven insights for the current user
 */
router.get("/my-behavior", authMiddleware, async (req, res) => {
    try {
        const userId = req.user._id;

        const [policies, claims, payments, loyalty] = await Promise.all([
            Policy.find({ customerId: userId }),
            Claim.find({ customerId: userId }),
            Payment.find({ userId }),
            LoyaltyProgram.findOne({ userId })
        ]);

        const recommendations = [];
        let riskLevel = 'Optimized';
        let riskScore = 85;
        let engagementScore = 0.5;

        // Calculate engagement based on activity and policies
        if (policies.length > 0) engagementScore += 0.2;
        if (policies.length > 2) engagementScore += 0.2;
        if (payments.length > 5) engagementScore += 0.1;
        engagementScore = Math.min(engagementScore, 1.0);

        // Calculate policy integrity based on payment history
        const onTimePayments = payments.filter(p => p.status === 'completed').length;
        const totalAttempts = payments.length;
        if (totalAttempts > 0) {
            riskScore = Math.round((onTimePayments / totalAttempts) * 100);
        }

        if (riskScore < 60) riskLevel = 'High';
        else if (riskScore < 80) riskLevel = 'Moderate';

        // Dynamic Recommendations logic
        if (policies.length === 0) {
            recommendations.push({
                priority: 'critical',
                action: 'Initialize Protection Layer',
                reason: 'No active policies detected. You are currently exposed to 100% of potential liability risks.',
                link: '/products'
            });
        }

        if (policies.some(p => p.lineOfBusiness === 'motor') && !policies.some(p => p.lineOfBusiness === 'property')) {
            recommendations.push({
                priority: 'high',
                action: 'Bundle Property Coverage',
                reason: 'We detected a motor policy. Bundling with property insurance can trigger a multi-line discount of up to 15%.',
                link: '/insurance/property'
            });
        }

        const expiringSoon = policies.filter(p => {
            if (!p.expiryDate) return false;
            const diff = new Date(p.expiryDate) - new Date();
            return diff > 0 && diff < (30 * 24 * 60 * 60 * 1000); // 30 days
        });

        if (expiringSoon.length > 0) {
            recommendations.push({
                priority: 'critical',
                action: 'Renew Expiring Policies',
                reason: `${expiringSoon.length} of your policies will terminate within 30 days. Renew now to maintain coverage continuity.`,
                link: '/dashboard/policies'
            });
        }

        if (claims.some(c => c.status === 'rejected')) {
            recommendations.push({
                priority: 'medium',
                action: 'Claim Protocol Review',
                reason: 'A recent claim rejection was detected. Reviewing our filing documentation could improve your success rate.',
                link: '/claims-info'
            });
        }

        if (loyalty && loyalty.points > 1000 && loyalty.tier === 'bronze') {
            recommendations.push({
                priority: 'low',
                action: 'Upgrade Loyalty Tier',
                reason: 'Your point balance qualifies you for a higher tier. Unlock enhanced benefits today.',
                link: '/dashboard?tab=rewards'
            });
        }

        res.json({
            success: true,
            recommendations,
            riskProfile: {
                riskLevel,
                score: riskScore,
                factors: [
                    policies.length > 0 ? 'Active Coverage History' : 'Lack of Coverage History',
                    claims.length > 0 ? `${claims.length} Claims Recorded` : 'Zero Claims (Positive)',
                    payments.length > 10 ? 'Long-term Payment Fidelity' : 'Limited Payment History'
                ]
            },
            engagement: {
                engagementScore,
                status: engagementScore > 0.8 ? 'Platinum' : (engagementScore > 0.6 ? 'Gold' : 'Standard'),
                tier: loyalty?.tier || 'bronze'
            }
        });

    } catch (error) {
        res.status(500).json({ message: "Insight generation failed", error: error.message });
    }
});

export default router;
