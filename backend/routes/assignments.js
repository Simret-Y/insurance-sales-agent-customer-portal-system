import express from "express";
import Policy from "../models/Policy.js";
import Claim from "../models/Claim.js";
import Payment from "../models/Payment.js";
import User from "../models/User.js";
import { authMiddleware, roleMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Middleware: Admin only (this route is decommissioned - assignments are now automated)
router.use(authMiddleware, roleMiddleware(["admin"]));

// Get all unassigned tasks
router.get("/unassigned", async (req, res) => {
    try {
        const [policies, claims, payments] = await Promise.all([
            Policy.find({
                status: { $in: ["under_review", "referred", "pending_payment"] },
                underwriterId: { $exists: false }
            }).populate("customerId", "fullName"),
            Claim.find({
                status: { $in: ["submitted", "under_review"] },
                assignedOfficerId: { $exists: false }
            }).populate("customerId", "fullName"),
            Payment.find({
                status: "pending_payment",
                assignedTo: { $exists: false }
            }).populate("userId", "fullName")
        ]);

        res.json({
            success: true,
            tasks: {
                policies,
                claims,
                payments
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch unassigned tasks", error: error.message });
    }
});

// Get staff by role for assignment
router.get("/staff/:role", async (req, res) => {
    try {
        const staff = await User.find({ role: req.params.role, isActive: true })
            .select("fullName email role");
        res.json({ success: true, staff });
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch staff", error: error.message });
    }
});

// Assign a task
router.post("/assign", async (req, res) => {
    try {
        const { taskType, taskId, userId } = req.body;

        let task;
        if (taskType === "policy") {
            task = await Policy.findByIdAndUpdate(taskId, { underwriterId: userId }, { new: true });
        } else if (taskType === "claim") {
            task = await Claim.findByIdAndUpdate(taskId, { assignedOfficerId: userId }, { new: true });
        } else if (taskType === "payout") {
            task = await Payment.findByIdAndUpdate(taskId, { assignedTo: userId }, { new: true });
        } else {
            return res.status(400).json({ message: "Invalid task type" });
        }

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        // Notify the assigned user
        try {
            const NotificationService = (await import("../services/notificationService.js")).default;
            await NotificationService.send(userId, 'info', {
                title: "New Task Assigned",
                message: `You have been assigned a new ${taskType} (${task.policyNumber || task.claimNumber || 'Payment'}).`,
                link: taskType === "policy" ? `/dashboard/policies/${task._id}` :
                    taskType === "claim" ? `/dashboard/claims/${task._id}` :
                        "/dashboard/finance-hub"
            });
        } catch (notifError) {
            console.error("Failed to send assignment notification:", notifError);
        }

        res.json({ success: true, message: "Task assigned successfully", task });
    } catch (error) {
        res.status(500).json({ message: "Assignment failed", error: error.message });
    }
});

export default router;
