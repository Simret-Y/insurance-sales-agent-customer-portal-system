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

/**
 * @route GET /api/analytics/my-behavior
 * @desc Get AI-driven insights for the current user
 */
router.get("/my-behavior", authMiddleware, async (req, res) => {
    try {
        const userId = req.user._id;

        const [policies, claims] = await Promise.all([
            Policy.find({ customerId: userId }),
            Claim.find({ customerId: userId })
        ]);

        // Mocking AI logic based on user data
        const recommendations = [];
        let riskLevel = 'Low';
        let engagementScore = 0.65;

        if (policies.length === 0) {
            recommendations.push({
                priority: 'critical',
                action: 'Start with Basic Life Insurance',
                reason: 'You currently have no active protection. Secure your family\'s future today.'
            });
        }

        if (policies.some(p => p.lineOfBusiness === 'motor') && !policies.some(p => p.lineOfBusiness === 'property')) {
            recommendations.push({
                priority: 'high',
                action: 'Add Home/Property Protection',
                reason: 'We noticed you have vehicle insurance. Extending this to your home could save you 15% on premiums.'
            });
        }

        if (claims.length > 1) {
            riskLevel = 'Medium';
            recommendations.push({
                priority: 'info',
                action: 'Defensive Driving Workshop',
                reason: 'Multiple claims detected. Completing our safety course could lower your next renewal premium.'
            });
        }

        if (policies.length > 2) {
            engagementScore = 0.92;
            recommendations.push({
                priority: 'info',
                action: 'Upgrade to Platinum Rewards',
                reason: 'As a multi-policy holder, you\'re eligible for exclusive concierge services.'
            });
        } else {
            recommendations.push({
                priority: 'low',
                action: 'Install Smart Monitoring',
                reason: 'Installing a water leak sensor can reduce your property risk and lower premiums.'
            });
        }

        res.json({
            success: true,
            recommendations,
            riskProfile: {
                riskLevel,
                factors: ['Policy History', 'Claim Frequency', 'Payment Reliability']
            },
            engagement: {
                engagementScore,
                status: engagementScore > 0.8 ? 'Excellent' : 'Good'
            }
        });

    } catch (error) {
        res.status(500).json({ message: "Insight generation failed", error: error.message });
    }
});

export default router;
