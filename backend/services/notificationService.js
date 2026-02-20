import Notification from '../models/Notification.js';
import User from '../models/User.js';

/**
 * Notification Service - Centralized notification creation and delivery
 */
class NotificationService {

  /**
   * Create notification for new policy product
   */
  static async notifyNewPolicyProduct(policyProduct, createdBy) {
    try {
      // Get all users (customers, agents, etc.)
      const users = await User.find({
        isActive: true,
        role: { $in: ['customer', 'agent', 'claim_officer', 'underwriter'] }
      }).select('_id role');

      const notifications = users.map(user => ({
        userId: user._id,
        type: 'policy_created',
        title: '🎉 New Insurance Product Available!',
        message: `${policyProduct.productName} is now available for purchase. Check it out and get covered today!`,
        priority: 'medium',
        relatedEntity: {
          entityType: 'policy',
          entityNumber: policyProduct.productName
        },
        actionUrl: '/dashboard/policies/new',
        actionLabel: 'View Product',
        channels: {
          inApp: true,
          email: user.role === 'customer' // Email only for customers
        },
        createdBy
      }));

      await Notification.createBulkNotifications(notifications);
      console.log(`✓ Sent ${notifications.length} notifications for new policy product`);
    } catch (error) {
      console.error('Error creating policy product notifications:', error);
    }
  }

  /**
   * Notify policy expiration (30, 15, 7, 3, 1 days before)
   */
  static async notifyPolicyExpiring(policy, daysUntilExpiry) {
    try {
      const notifications = [];

      // Notify customer
      notifications.push({
        userId: policy.customerId,
        type: 'policy_expiring',
        title: `⚠️ Policy Expiring in ${daysUntilExpiry} Days`,
        message: `Your ${policy.productName} policy (${policy.policyNumber}) will expire on ${new Date(policy.endDate).toLocaleDateString()}. Renew now to avoid coverage gaps.`,
        priority: daysUntilExpiry <= 7 ? 'high' : 'medium',
        relatedEntity: {
          entityType: 'policy',
          entityId: policy._id,
          entityNumber: policy.policyNumber
        },
        actionUrl: `/dashboard/policies/${policy._id}`,
        actionLabel: 'Renew Policy',
        channels: {
          inApp: true,
          email: true,
          sms: daysUntilExpiry <= 3
        }
      });

      // Notify assigned agent if exists
      if (policy.agentId) {
        notifications.push({
          userId: policy.agentId,
          type: 'policy_expiring',
          title: `📋 Client Policy Expiring Soon`,
          message: `Policy ${policy.policyNumber} for ${policy.customerId?.fullName || 'customer'} expires in ${daysUntilExpiry} days. Follow up for renewal.`,
          priority: 'medium',
          relatedEntity: {
            entityType: 'policy',
            entityId: policy._id,
            entityNumber: policy.policyNumber
          },
          actionUrl: `/dashboard/policies/${policy._id}`,
          actionLabel: 'View Policy',
          channels: { inApp: true, email: true }
        });
      }

      await Notification.createBulkNotifications(notifications);
    } catch (error) {
      console.error('Error creating policy expiry notifications:', error);
    }
  }

  /**
   * Notify claim status change
   */
  static async notifyClaimStatusChange(claim, oldStatus, newStatus) {
    try {
      const statusMessages = {
        submitted: 'Your claim has been submitted successfully',
        under_review: 'Your claim is now under review by our team',
        approved: '✅ Great news! Your claim has been approved',
        rejected: 'Your claim has been rejected',
        settled: '💰 Your claim has been settled and payment processed'
      };

      const notifications = [];

      // Notify customer
      notifications.push({
        userId: claim.customerId,
        type: `claim_${newStatus}`,
        title: `Claim Update: ${claim.claimNumber}`,
        message: statusMessages[newStatus] || `Your claim status changed to ${newStatus}`,
        priority: ['approved', 'rejected', 'settled'].includes(newStatus) ? 'high' : 'medium',
        relatedEntity: {
          entityType: 'claim',
          entityId: claim._id,
          entityNumber: claim.claimNumber
        },
        actionUrl: `/dashboard/claims/${claim._id}`,
        actionLabel: 'View Claim',
        channels: {
          inApp: true,
          email: true,
          sms: ['approved', 'settled'].includes(newStatus)
        }
      });

      // Notify assigned claim officer
      if (claim.assignedTo) {
        notifications.push({
          userId: claim.assignedTo,
          type: 'claim_updated',
          title: `Claim ${claim.claimNumber} Updated`,
          message: `Status changed from ${oldStatus} to ${newStatus}`,
          priority: 'low',
          relatedEntity: {
            entityType: 'claim',
            entityId: claim._id,
            entityNumber: claim.claimNumber
          },
          actionUrl: `/dashboard/claims/${claim._id}`,
          actionLabel: 'Review Claim',
          channels: { inApp: true }
        });
      }

      await Notification.createBulkNotifications(notifications);
    } catch (error) {
      console.error('Error creating claim status notifications:', error);
    }
  }

  /**
   * Notify payment due
   */
  static async notifyPaymentDue(policy, daysUntilDue) {
    try {
      await Notification.createNotification({
        userId: policy.customerId,
        type: 'payment_due',
        title: `💳 Payment Due in ${daysUntilDue} Days`,
        message: `Your premium payment of ETB ${policy.premiumBreakdown?.totalPayable || 0} is due soon for policy ${policy.policyNumber}.`,
        priority: daysUntilDue <= 3 ? 'high' : 'medium',
        relatedEntity: {
          entityType: 'policy',
          entityId: policy._id,
          entityNumber: policy.policyNumber
        },
        actionUrl: `/dashboard/payments`,
        actionLabel: 'Pay Now',
        channels: {
          inApp: true,
          email: true,
          sms: daysUntilDue <= 3
        }
      });
    } catch (error) {
      console.error('Error creating payment due notification:', error);
    }
  }

  /**
   * Notify completion of policy activation (broadcast to staff)
   */
  static async notifyPolicyActivation(policy, user) {
    try {
      // 1. Notify the Buyer (High Priority)
      await Notification.createNotification({
        userId: user._id,
        type: 'policy_activated',
        title: '✅ Policy Fully Activated!',
        message: `Congratulations! Your ${policy.productName} policy (${policy.policyNumber}) is now active and in force. You are officially covered.`,
        priority: 'high',
        relatedEntity: {
          entityType: 'policy',
          entityId: policy._id,
          entityNumber: policy.policyNumber
        },
        actionUrl: `/dashboard/policies/${policy._id}`,
        actionLabel: 'View Policy Schedule',
        channels: { inApp: true, email: true, sms: true }
      });

      // 2. Notify Staff (Admins and Agents)
      const staffMembers = await User.find({
        isActive: true,
        role: { $in: ['admin', 'agent', 'underwriter'] }
      }).select('_id role');

      const staffNotifications = staffMembers.map(staff => ({
        userId: staff._id,
        type: 'policy_activated',
        title: '📈 New Policy Activated',
        message: `Customer ${user.fullName} has successfully activated policy ${policy.policyNumber} (${policy.productName}).`,
        priority: 'medium',
        relatedEntity: {
          entityType: 'policy',
          entityId: policy._id,
          entityNumber: policy.policyNumber
        },
        actionUrl: `/dashboard/policies/${policy._id}`,
        actionLabel: 'View Details',
        channels: { inApp: true, email: staff.role === 'admin' }
      }));

      if (staffNotifications.length > 0) {
        await Notification.createBulkNotifications(staffNotifications);
      }
      console.log(`✓ Broadcasted activation of ${policy.policyNumber} to ${staffNotifications.length + 1} users`);
    } catch (error) {
      console.error('Error in notifyPolicyActivation:', error);
    }
  }

  /**
   * Notify payment received
   */
  static async notifyPaymentReceived(payment, policy) {
    try {
      await Notification.createNotification({
        userId: payment.userId || payment.customerId || policy.customerId,
        type: 'payment_received',
        title: '✅ Payment Received',
        message: `We've received your payment of ETB ${payment.amount}. Your policy ${policy.policyNumber} is now active.`,
        priority: 'medium',
        relatedEntity: {
          entityType: 'payment',
          entityId: payment._id
        },
        actionUrl: `/dashboard/policies/${policy._id}`,
        actionLabel: 'View Policy',
        channels: {
          inApp: true,
          email: true
        }
      });
    } catch (error) {
      console.error('Error creating payment received notification:', error);
    }
  }

  /**
   * Notify new user registration
   */
  static async notifyUserRegistration(user) {
    try {
      // Welcome notification for the new user
      await Notification.createNotification({
        userId: user._id,
        type: 'user_registered',
        title: '👋 Welcome to Tsehay Insurance!',
        message: `Hi ${user.fullName}, welcome aboard! Explore our insurance products and get covered today.`,
        priority: 'medium',
        actionUrl: '/dashboard',
        actionLabel: 'Get Started',
        channels: {
          inApp: true,
          email: true
        }
      });

      // Notify admins of new customer registration
      if (user.role === 'customer') {
        const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
        const adminNotifications = admins.map(admin => ({
          userId: admin._id,
          type: 'user_registered',
          title: '👤 New Customer Registered',
          message: `${user.fullName} (${user.email}) just registered as a customer.`,
          priority: 'low',
          actionUrl: `/dashboard/users/${user._id}`,
          actionLabel: 'View Profile',
          channels: { inApp: true }
        }));

        await Notification.createBulkNotifications(adminNotifications);
      }
    } catch (error) {
      console.error('Error creating user registration notifications:', error);
    }
  }

  /**
   * Notify agent assignment
   */
  static async notifyAgentAssignment(customer, agent) {
    try {
      const notifications = [];

      // Notify customer
      notifications.push({
        userId: customer._id,
        type: 'agent_assigned',
        title: '🤝 Agent Assigned',
        message: `${agent.fullName} is now your dedicated insurance agent. They'll help you with all your insurance needs.`,
        priority: 'medium',
        actionUrl: `/dashboard`,
        actionLabel: 'Contact Agent',
        channels: { inApp: true, email: true }
      });

      // Notify agent
      notifications.push({
        userId: agent._id,
        type: 'agent_assigned',
        title: '👥 New Client Assigned',
        message: `${customer.fullName} has been assigned to you. Reach out to introduce yourself!`,
        priority: 'medium',
        actionUrl: `/dashboard/clients`,
        actionLabel: 'View Clients',
        channels: { inApp: true }
      });

      await Notification.createBulkNotifications(notifications);
    } catch (error) {
      console.error('Error creating agent assignment notifications:', error);
    }
  }

  /**
   * Notify document verification
   */
  static async notifyDocumentVerified(userId, documentType, verified) {
    try {
      await Notification.createNotification({
        userId,
        type: 'document_verified',
        title: verified ? '✅ Document Verified' : '❌ Document Rejected',
        message: verified
          ? `Your ${documentType} has been verified successfully.`
          : `Your ${documentType} was rejected. Please upload a valid document.`,
        priority: 'medium',
        actionUrl: '/dashboard/settings',
        actionLabel: 'View Documents',
        channels: { inApp: true, email: true }
      });
    } catch (error) {
      console.error('Error creating document verification notification:', error);
    }
  }

  /**
   * Generic send method for backward compatibility or direct usage
   */
  static async send(userId, type, content, unused_channels = null) {
    try {
      return await Notification.createNotification({
        userId,
        type: type === 'success' ? 'policy_updated' : 'system_announcement',
        title: content.title || 'Notification',
        message: content.message || '',
        relatedEntity: {
          entityId: content.relatedId,
          entityType: content.relatedModel ? content.relatedModel.toLowerCase() : undefined
        },
        actionUrl: content.link,
        channels: { inApp: true, email: true }
      });
    } catch (error) {
      console.error('Error in NotificationService.send:', error);
    }
  }

  static async notifyPolicyPurchase(policy, user, assignedUnderwriter = null) {
    try {
      console.log(`[NotificationService] Starting notifyPolicyPurchase for policy ${policy.policyNumber}`);

      const notifications = [];

      // 1. Notify the Buyer
      notifications.push({
        userId: user._id,
        type: 'policy_created',
        title: '🎉 Policy Created! Payment Required',
        message: `Your ${policy.productName} policy (${policy.policyNumber}) has been created. Please complete the payment to activate coverage.`,
        priority: 'high',
        relatedEntity: {
          entityType: 'policy',
          entityId: policy._id,
          entityNumber: policy.policyNumber
        },
        actionUrl: `/dashboard/policies/${policy._id}`,
        actionLabel: 'View Policy',
        channels: { inApp: true, email: true }
      });

      // 2. Notify Assigned Underwriter
      if (assignedUnderwriter) {
        notifications.push({
          userId: assignedUnderwriter._id,
          type: 'policy_assigned',
          title: '📄 New Policy Assignment',
          message: `You have been assigned to review a new ${policy.productName} policy (${policy.policyNumber}) from ${user.fullName}.`,
          priority: 'medium',
          relatedEntity: {
            entityType: 'policy',
            entityId: policy._id,
            entityNumber: policy.policyNumber
          },
          actionUrl: `/dashboard/policies/${policy._id}`,
          actionLabel: 'Review Policy',
          channels: { inApp: true, email: true }
        });
      }

      // 3. Notify Admins (For Awareness)
      const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
      admins.forEach(admin => {
        notifications.push({
          userId: admin._id,
          type: 'policy_created',
          title: '📄 New Policy Proposal',
          message: `A new ${policy.productName} policy (${policy.policyNumber}) has been proposed and assigned to ${assignedUnderwriter?.fullName || 'system'}.`,
          priority: 'low',
          relatedEntity: {
            entityType: 'policy',
            entityId: policy._id,
            entityNumber: policy.policyNumber
          },
          actionUrl: `/dashboard/policies/${policy._id}`,
          actionLabel: 'View Policy',
          channels: { inApp: true }
        });
      });

      if (notifications.length > 0) {
        await Notification.createBulkNotifications(notifications);
      }
    } catch (error) {
      console.error('Error creating policy purchase notifications:', error);
    }
  }

  /**
   * System announcement to all users
   */
  static async createSystemAnnouncement(title, message, targetRoles = null) {
    try {
      const query = { isActive: true };
      if (targetRoles) {
        query.role = { $in: targetRoles };
      }

      const users = await User.find(query).select('_id');
      const notifications = users.map(user => ({
        userId: user._id,
        type: 'system_announcement',
        title,
        message,
        priority: 'medium',
        channels: { inApp: true, email: true }
      }));

      await Notification.createBulkNotifications(notifications);
      console.log(`✓ Sent system announcement to ${notifications.length} users`);
    } catch (error) {
      console.error('Error creating system announcement:', error);
    }
  }

  static async notifyClaimSubmitted(claim, customer, assignedOfficer = null) {
    try {
      const notifications = [];

      // 1. Notify customer
      notifications.push({
        userId: customer._id,
        type: 'claim_submitted',
        title: '📋 Claim Submitted Successfully',
        message: `Your claim ${claim.claimNumber} has been submitted and is under review. We'll notify you of any updates.`,
        priority: 'medium',
        relatedEntity: {
          entityType: 'claim',
          entityId: claim._id,
          entityNumber: claim.claimNumber
        },
        actionUrl: `/dashboard/claims/${claim._id}`,
        actionLabel: 'View Claim',
        channels: { inApp: true, email: true }
      });

      // 2. Notify Assigned Officer
      if (assignedOfficer) {
        notifications.push({
          userId: assignedOfficer._id,
          type: 'claim_assigned',
          title: '🔔 New Claim Assigned',
          message: `You have been assigned to review claim ${claim.claimNumber} from ${customer.fullName}.`,
          priority: 'medium',
          relatedEntity: {
            entityType: 'claim',
            entityId: claim._id,
            entityNumber: claim.claimNumber
          },
          actionUrl: `/dashboard/claims/${claim._id}`,
          actionLabel: 'Process Claim',
          channels: { inApp: true }
        });
      }

      // 3. Notify Admins
      const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
      admins.forEach(admin => {
        notifications.push({
          userId: admin._id,
          type: 'claim_submitted',
          title: '🔔 New Claim Submitted',
          message: `${customer.fullName} submitted claim ${claim.claimNumber}. Assigned to ${assignedOfficer?.fullName || 'system'}.`,
          priority: 'low',
          relatedEntity: {
            entityType: 'claim',
            entityId: claim._id,
            entityNumber: claim.claimNumber
          },
          actionUrl: `/dashboard/claims/${claim._id}`,
          actionLabel: 'View Details',
          channels: { inApp: true }
        });
      });

      await Notification.createBulkNotifications(notifications);
      console.log(`✓ Sent notifications for claim submission (Customer + assigned officer)`);
    } catch (error) {
      console.error('Error creating claim submission notifications:', error);
    }
  }

  /**
   * Notify claim assignment
   */
  static async notifyClaimAssigned(claim, officer, customer) {
    try {
      const notifications = [];

      // Notify customer
      notifications.push({
        userId: customer._id,
        type: 'claim_assigned',
        title: '👤 Claim Officer Assigned',
        message: `Your claim ${claim.claimNumber} has been assigned to ${officer.fullName} for review.`,
        priority: 'medium',
        relatedEntity: {
          entityType: 'claim',
          entityId: claim._id,
          entityNumber: claim.claimNumber
        },
        actionUrl: `/dashboard/claims/${claim._id}`,
        actionLabel: 'View Claim',
        channels: { inApp: true }
      });

      // Notify officer
      notifications.push({
        userId: officer._id,
        type: 'claim_assigned',
        title: '📋 Claim Assigned to You',
        message: `Claim ${claim.claimNumber} from ${customer.fullName} has been assigned to you for review.`,
        priority: 'high',
        relatedEntity: {
          entityType: 'claim',
          entityId: claim._id,
          entityNumber: claim.claimNumber
        },
        actionUrl: `/dashboard/claims/${claim._id}`,
        actionLabel: 'Review Claim',
        channels: { inApp: true, email: true }
      });

      await Notification.createBulkNotifications(notifications);
    } catch (error) {
      console.error('Error creating claim assignment notifications:', error);
    }
  }

  /**
   * Notify claim payment/disbursement
   */
  static async notifyClaimPayment(claim, payment, customer) {
    try {
      await Notification.createNotification({
        userId: customer._id,
        type: 'claim_paid',
        title: '💰 Claim Payment Processed',
        message: `Your claim ${claim.claimNumber} has been paid. ETB ${payment.amount} has been disbursed to your account.`,
        priority: 'high',
        relatedEntity: {
          entityType: 'claim',
          entityId: claim._id,
          entityNumber: claim.claimNumber
        },
        actionUrl: `/dashboard/claims/${claim._id}`,
        actionLabel: 'View Claim',
        channels: { inApp: true, email: true, sms: true }
      });
    } catch (error) {
      console.error('Error creating claim payment notification:', error);
    }
  }

  /**
   * Notify user account suspension
   */
  static async notifyUserSuspended(user, adminName) {
    try {
      await Notification.createNotification({
        userId: user._id,
        type: 'account_suspended',
        title: '⚠️ Account Suspended',
        message: `Your account has been suspended by ${adminName}. Please contact support for more information.`,
        priority: 'high',
        actionUrl: '/support',
        actionLabel: 'Contact Support',
        channels: { inApp: true, email: true }
      });
    } catch (error) {
      console.error('Error creating account suspension notification:', error);
    }
  }

  /**
   * Notify user account activation
   */
  static async notifyUserActivated(user, adminName) {
    try {
      await Notification.createNotification({
        userId: user._id,
        type: 'account_activated',
        title: '✅ Account Activated',
        message: `Your account has been activated by ${adminName}. You can now access all services.`,
        priority: 'high',
        actionUrl: '/dashboard',
        actionLabel: 'Go to Dashboard',
        channels: { inApp: true, email: true }
      });
    } catch (error) {
      console.error('Error creating account activation notification:', error);
    }
  }

  /**
   * Notify payment failure
   */
  static async notifyPaymentFailed(payment, user, reason) {
    try {
      await Notification.createNotification({
        userId: user._id,
        type: 'payment_failed',
        title: '❌ Payment Failed',
        message: `Your payment of ETB ${payment.amount} failed. Reason: ${reason}. Please try again.`,
        priority: 'high',
        relatedEntity: {
          entityType: 'payment',
          entityId: payment._id
        },
        actionUrl: '/dashboard/payments',
        actionLabel: 'Retry Payment',
        channels: { inApp: true, email: true }
      });
    } catch (error) {
      console.error('Error creating payment failure notification:', error);
    }
  }

  /**
   * Notify commission approval
   */
  static async notifyCommissionApproved(commission, agent, amount) {
    try {
      await Notification.createNotification({
        userId: agent._id,
        type: 'commission_approved',
        title: '💰 Commission Approved',
        message: `Your commission of ETB ${amount} has been approved and will be disbursed soon.`,
        priority: 'high',
        actionUrl: '/dashboard/commissions',
        actionLabel: 'View Commissions',
        channels: { inApp: true, email: true, sms: true }
      });
    } catch (error) {
      console.error('Error creating commission approval notification:', error);
    }
  }
}

export default NotificationService;
