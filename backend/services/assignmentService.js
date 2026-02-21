import User from '../models/User.js';
import Policy from '../models/Policy.js';
import Claim from '../models/Claim.js';
import Payment from '../models/Payment.js';

/**
 * Assignment Service - Automatically handles task distribution based on workload
 */
class AssignmentService {
    /**
     * Find the least busy staff member of a given role
     * @param {string} role - The role to search for (underwriter, claim_officer, finance_manager)
     * @returns {Promise<User>} The least busy user
     */
    static async findLeastBusyStaff(role) {
        try {
            // 1. Get all active staff with the target role
            // Use $ne: false to include users where isActive might be undefined (defaulting to true)
            const staff = await User.find({
                role,
                isActive: { $ne: false }
            }).select('_id fullName email');

            if (!staff || staff.length === 0) {
                console.warn(`[AssignmentService] No active staff found for role: ${role}`);
                return null;
            }

            const staffWorkloads = await Promise.all(staff.map(async (member) => {
                let activeTaskCount = 0;

                if (role === 'underwriter') {
                    activeTaskCount = await Policy.countDocuments({
                        underwriterId: member._id,
                        status: { $in: ['under_review', 'referred', 'pending_payment'] }
                    });
                } else if (role === 'claim_officer') {
                    activeTaskCount = await Claim.countDocuments({
                        assignedOfficerId: member._id,
                        status: { $in: ['submitted', 'under_review', 'acknowledged'] }
                    });
                } else if (role === 'finance_manager') {
                    activeTaskCount = await Payment.countDocuments({
                        assignedTo: member._id,
                        status: 'pending_payment'
                    });
                }

                return { member, activeTaskCount };
            }));

            // 2. Sort by task count and return the one with the least tasks
            staffWorkloads.sort((a, b) => a.activeTaskCount - b.activeTaskCount);

            console.log(`[AssignmentService] Assignment candidates for ${role}:`,
                staffWorkloads.map(w => `${w.member.fullName} (${w.activeTaskCount})`).join(', ')
            );

            return staffWorkloads[0].member;
        } catch (error) {
            console.error(`[AssignmentService] Error finding least busy staff:`, error);
            return null;
        }
    }

    /**
     * Automatically assign a policy to an underwriter
     */
    static async autoAssignPolicy(policy) {
        const assignedUnderwriter = await this.findLeastBusyStaff('underwriter');
        if (assignedUnderwriter) {
            policy.underwriterId = assignedUnderwriter._id;
            await policy.save();
            console.log(`[AssignmentService] Policy ${policy.policyNumber} auto-assigned to ${assignedUnderwriter.fullName}`);
            return assignedUnderwriter;
        }
        return null;
    }

    /**
     * Automatically assign a claim to a claim officer
     */
    static async autoAssignClaim(claim) {
        const assignedOfficer = await this.findLeastBusyStaff('claim_officer');
        if (assignedOfficer) {
            claim.assignedOfficerId = assignedOfficer._id;
            await claim.save();
            console.log(`[AssignmentService] Claim ${claim.claimNumber} auto-assigned to ${assignedOfficer.fullName}`);
            return assignedOfficer;
        }
        return null;
    }

    /**
     * Automatically assign a payout/payment to a finance manager
     */
    static async autoAssignPayment(payment) {
        const assignedManager = await this.findLeastBusyStaff('finance_manager');
        if (assignedManager) {
            payment.assignedTo = assignedManager._id;
            await payment.save();
            console.log(`[AssignmentService] Payment ${payment._id} auto-assigned to ${assignedManager.fullName}`);
            return assignedManager;
        }
        return null;
    }
}

export default AssignmentService;
