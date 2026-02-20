import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import {
    UserGroupIcon,
    ClipboardDocumentCheckIcon,
    BanknotesIcon,
    CheckBadgeIcon,
    ArrowPathIcon,
    ArrowRightIcon,
    FunnelIcon,
    DocumentTextIcon
} from "@heroicons/react/24/outline";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import moment from "moment";

const OperationsManagerDashboard = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('policies');
    const [tasks, setTasks] = useState({
        policies: [],
        claims: [],
        payments: []
    });
    const [staff, setStaff] = useState({
        underwriter: [],
        claim_officer: [],
        finance_manager: []
    });
    const [assignmentLoading, setAssignmentLoading] = useState({});

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const [tasksRes, underwritersRes, officersRes, financeRes] = await Promise.all([
                api.get("/assignments/unassigned"),
                api.get("/assignments/staff/underwriter"),
                api.get("/assignments/staff/claim_officer"),
                api.get("/assignments/staff/finance_manager")
            ]);

            setTasks(tasksRes.data.tasks);
            setStaff({
                underwriter: underwritersRes.data.staff,
                claim_officer: officersRes.data.staff,
                finance_manager: financeRes.data.staff
            });
        } catch (error) {
            console.error("Dashboard load error", error);
            toast.error("Failed to load operations data");
        } finally {
            setLoading(false);
        }
    };

    const handleAssign = async (taskType, taskId, userId) => {
        if (!userId) return;

        try {
            setAssignmentLoading(prev => ({ ...prev, [taskId]: true }));
            await api.post("/assignments/assign", {
                taskType,
                taskId,
                userId
            });

            toast.success("Task assigned successfully");
            // Refresh tasks
            const tasksRes = await api.get("/assignments/unassigned");
            setTasks(tasksRes.data.tasks);
        } catch (error) {
            toast.error("Assignment failed");
        } finally {
            setAssignmentLoading(prev => ({ ...prev, [taskId]: false }));
        }
    };

    const tabs = [
        { id: 'policies', name: 'Policy Underwriting', icon: ClipboardDocumentCheckIcon, count: tasks.policies.length, staffRole: 'underwriter' },
        { id: 'claims', name: 'Claim Processing', icon: DocumentTextIcon, count: tasks.claims.length, staffRole: 'claim_officer' },
        { id: 'payments', name: 'Payment Approval', icon: BanknotesIcon, count: tasks.payments.length, staffRole: 'finance_manager' },
    ];

    if (loading) return <LoadingSpinner fullPage />;

    return (
        <div className="p-6 space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-secondary-900 tracking-tight">
                        Operations Control Center
                    </h1>
                    <p className="text-secondary-500 mt-1">
                        Workflow Management & Task Distribution
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Button
                        variant="secondary"
                        onClick={fetchDashboardData}
                        className="flex items-center gap-2"
                    >
                        <ArrowPathIcon className="h-5 w-5" />
                        Refresh Queue
                    </Button>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {tabs.map((tab) => (
                    <Card key={tab.id} onClick={() => setActiveTab(tab.id)} className={clsx(
                        "cursor-pointer transition-all border-2",
                        activeTab === tab.id ? "border-primary-500 bg-primary-50/30" : "border-transparent hover:border-secondary-200"
                    )}>
                        <div className="flex items-center gap-4">
                            <div className={clsx(
                                "p-3 rounded-xl",
                                activeTab === tab.id ? "bg-primary-500 text-white" : "bg-secondary-100 text-secondary-600"
                            )}>
                                <tab.icon className="h-8 w-8" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-secondary-500 uppercase tracking-wider">{tab.name}</p>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-2xl font-bold text-secondary-900">{tab.count}</span>
                                    <span className="text-sm text-secondary-400 font-medium">pending</span>
                                </div>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            {/* Task List */}
            <Card className="overflow-hidden border-secondary-200">
                <div className="p-6 border-b border-secondary-100 flex items-center justify-between bg-secondary-50/50">
                    <div className="flex items-center gap-2">
                        <FunnelIcon className="h-5 w-5 text-secondary-400" />
                        <h2 className="text-lg font-bold text-secondary-900">
                            Unassigned {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
                        </h2>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-secondary-50">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-secondary-500 uppercase tracking-wider">Reference</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-secondary-500 uppercase tracking-wider">Customer</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-secondary-500 uppercase tracking-wider">Details</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-secondary-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-secondary-500 uppercase tracking-wider">Assign To Staff</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-secondary-100 bg-white">
                            <AnimatePresence mode="popLayout">
                                {tasks[activeTab].map((task) => (
                                    <motion.tr
                                        key={task._id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        className="hover:bg-secondary-50/50 transition-colors"
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="font-mono text-sm font-bold text-primary-600 bg-primary-50 px-2 py-1 rounded">
                                                {task.policyNumber || task.claimNumber || task.transactionId}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-semibold text-secondary-900">
                                                {task.customerId?.fullName || task.userId?.fullName || "Guest User"}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-secondary-600">
                                                {activeTab === 'policies' ? task.productName :
                                                    activeTab === 'claims' ? task.typeOfLoss :
                                                        `ETB ${task.amount?.toLocaleString()}`}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                            {moment(task.createdAt).format('MMM DD, YYYY')}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <select
                                                    className="block w-48 text-sm border-secondary-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 bg-white shadow-sm"
                                                    onChange={(e) => handleAssign(
                                                        activeTab === 'policies' ? 'policy' :
                                                            activeTab === 'claims' ? 'claim' : 'payout',
                                                        task._id,
                                                        e.target.value
                                                    )}
                                                    defaultValue=""
                                                    disabled={assignmentLoading[task._id]}
                                                >
                                                    <option value="" disabled>Select Staff...</option>
                                                    {staff[tabs.find(t => t.id === activeTab).staffRole].map(s => (
                                                        <option key={s._id} value={s._id}>{s.fullName}</option>
                                                    ))}
                                                </select>
                                                <div className={clsx(
                                                    "w-8 h-8 flex items-center justify-center",
                                                    assignmentLoading[task._id] ? "animate-spin" : "hidden"
                                                )}>
                                                    <ArrowPathIcon className="h-5 w-5 text-primary-500" />
                                                </div>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                            {tasks[activeTab].length === 0 && (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center">
                                        <div className="flex flex-col items-center gap-2">
                                            <CheckBadgeIcon className="h-12 w-12 text-secondary-200" />
                                            <p className="text-secondary-500 font-medium">All clear! No unassigned {activeTab} in queue.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Information Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                <Card className="bg-gradient-to-br from-primary-600 to-primary-800 text-white">
                    <h3 className="text-lg font-bold mb-2">Assignment Rules</h3>
                    <ul className="space-y-2 text-primary-50 opacity-90 text-sm">
                        <li className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-white"></span>
                            Policies are assigned to Underwriters for risk assessment.
                        </li>
                        <li className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-white"></span>
                            Claims are routed to Claim Officers for investigation.
                        </li>
                        <li className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-white"></span>
                            Payouts must be processed by Finance Managers for disbursement.
                        </li>
                    </ul>
                </Card>

                <Card className="bg-secondary-900 text-white">
                    <h3 className="text-lg font-bold mb-2">Operational Insights</h3>
                    <p className="text-secondary-400 text-sm leading-relaxed">
                        Task distribution ensures balanced workloads across departments. Assigned tasks will move from the general pool to individual staff dashboards, improving turnaround time and accountability.
                    </p>
                </Card>
            </div>
        </div>
    );
};

export default OperationsManagerDashboard;
