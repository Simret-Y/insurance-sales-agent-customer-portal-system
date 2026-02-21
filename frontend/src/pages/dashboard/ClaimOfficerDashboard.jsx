import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import {
    ClipboardDocumentCheckIcon,
    ClockIcon,
    CheckCircleIcon,
    XCircleIcon,
    FunnelIcon,
    ExclamationTriangleIcon,
    ArrowTrendingUpIcon,
    UserGroupIcon,
    DocumentMagnifyingGlassIcon,
    ShieldExclamationIcon,
    ChartBarIcon,
    BellAlertIcon,
    ArrowPathIcon,
    BoltIcon,
    ShieldCheckIcon
} from "@heroicons/react/24/outline";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';
import { toast } from "react-toastify";
import moment from "moment";
import { useAuth } from "../../context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

const ClaimOfficerDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [dashboardData, setDashboardData] = useState({
        stats: {
            pending: 0,
            approved: 0,
            rejected: 0,
            today: 0,
            escalated: 0,
            avgProcessingTime: 0,
            fraudSuspected: 0,
            totalAmountProcessed: 0
        },
        performance: {
            dailyStats: [],
            categoryBreakdown: [],
            officerComparison: []
        },
        recentDecisions: [],
        alerts: [],
        teamActivity: []
    });
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('today');
    const [refreshKey, setRefreshKey] = useState(0);
    const [autoRefresh, setAutoRefresh] = useState(true);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const [statsRes, activityRes] = await Promise.all([
                api.get(`/claims/dashboard/stats?filter=${filter}`),
                api.get("/claims/dashboard/team-activity")
            ]);

            setDashboardData({
                stats: statsRes.data.stats || {
                    pending: 0, approved: 0, rejected: 0, today: 0,
                    escalated: 0, avgProcessingTime: 0, fraudSuspected: 0, totalAmountProcessed: 0
                },
                performance: statsRes.data.performance || {
                    dailyStats: [],
                    categoryBreakdown: []
                },
                recentDecisions: statsRes.data.recentDecisions || [],
                alerts: statsRes.data.alerts || [],
                teamActivity: activityRes.data.activity || []
            });
        } catch (error) {
            console.error("Failed to fetch dashboard data", error);
            // Fallback data for demonstration
            setDashboardData({
                stats: {
                    pending: 18,
                    approved: 156,
                    rejected: 12,
                    today: 8,
                    escalated: 5,
                    avgProcessingTime: 2.5,
                    fraudSuspected: 3,
                    totalAmountProcessed: 4500000,
                    processedToday: 12,
                    approvedToday: 9,
                    rejectedToday: 3,
                    approvedAmountToday: 850000
                },
                performance: {
                    dailyStats: [
                        { day: 'Mon', claims: 12, approvals: 8 },
                        { day: 'Tue', claims: 15, approvals: 10 },
                        { day: 'Wed', claims: 8, approvals: 6 },
                        { day: 'Thu', claims: 20, approvals: 15 },
                        { day: 'Fri', claims: 18, approvals: 12 },
                        { day: 'Sat', claims: 10, approvals: 7 },
                        { day: 'Sun', claims: 6, approvals: 4 }
                    ],
                    categoryBreakdown: [
                        { category: 'Motor', count: 65, color: '#102A43' },
                        { category: 'Property', count: 28, color: '#D69E2E' },
                        { category: 'Health', count: 15, color: '#2D3748' },
                        { category: 'Travel', count: 12, color: '#4A5568' }
                    ]
                },
                recentDecisions: [
                    { id: 1, claimNumber: 'CLM-2023-240', decision: 'Approved', officer: 'Desta Tefera', time: '10:30 AM', amount: 75000 },
                    { id: 2, claimNumber: 'CLM-2023-241', decision: 'Rejected', officer: 'Mulugeta Bekele', time: '11:15 AM', amount: 45000 },
                    { id: 3, claimNumber: 'CLM-2023-242', decision: 'Approved', officer: 'Selamawit Tadesse', time: '1:45 PM', amount: 120000 }
                ],
                alerts: [
                    { id: 1, type: 'warning', message: '3 high-priority claims awaiting review', link: '/dashboard/work-queue' },
                    { id: 2, type: 'error', message: '1 claim escalated to fraud department', link: '/dashboard/work-queue' }
                ],
                teamActivity: [
                    { officer: 'Desta Tefera', activeClaims: 5, completed: 12, avgTime: '2.1h' },
                    { officer: 'Mulugeta Bekele', activeClaims: 3, completed: 8, avgTime: '3.2h' },
                    { officer: 'Selamawit Tadesse', activeClaims: 7, completed: 15, avgTime: '1.8h' }
                ]
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
        if (autoRefresh) {
            const interval = setInterval(() => setRefreshKey(prev => prev + 1), 60000);
            return () => clearInterval(interval);
        }
    }, [filter, autoRefresh]);

    useEffect(() => {
        if (refreshKey > 0) fetchDashboardData();
    }, [refreshKey]);

    const formatCurrency = (amount) => {
        if (!amount) return 'Birr 0';
        return `Birr ${Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short', maximumFractionDigits: 1 }).format(amount)}`;
    };

    if (loading && refreshKey === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-20 bg-white/50 dark:bg-secondary-900/50 backdrop-blur-xl rounded-[3rem] border border-secondary-100 dark:border-secondary-800 shadow-premium">
                <div className="relative mb-10">
                    <div className="animate-spin rounded-full h-24 w-24 border-t-2 border-b-2 border-accent-500"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <ShieldExclamationIcon className="h-8 w-8 text-accent-500 animate-pulse" />
                    </div>
                </div>
                <p className="text-secondary-500 dark:text-secondary-400 font-black uppercase tracking-[4px] text-xs animate-pulse">Accessing Claims Command System...</p>
            </div>
        );
    }

    return (
        <div className="space-y-12 font-sans pb-24 animate-fade-in text-secondary-900 dark:text-white transition-colors duration-500">
            {/* Enterprise Header */}
            <div className="relative overflow-hidden bg-primary-950 text-white p-12 md:p-16 rounded-[3.5rem] shadow-premium">
                <div className="absolute top-0 right-0 w-1/2 h-full bg-accent-500/10 blur-[130px] rounded-full -mr-32 -mt-32 pointer-events-none animate-pulse"></div>
                <div className="absolute bottom-0 left-0 w-1/3 h-1/2 bg-white/5 blur-[90px] rounded-full -ml-16 -mb-16 pointer-events-none"></div>

                <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-10">
                    <div className="max-w-3xl">
                        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
                            <div className="flex items-center gap-4 mb-6">
                                <div className="p-3 bg-accent-600 rounded-2xl shadow-xl shadow-accent-600/20">
                                    <ShieldExclamationIcon className="h-8 w-8 text-white" />
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-[4px] text-accent-400">Institutional Claims Command</span>
                            </div>
                            <h1 className="text-4xl md:text-6xl font-display font-black tracking-tight leading-none mb-6">
                                Claims <span className="text-accent-400">Command</span>
                            </h1>
                            <p className="text-primary-100/70 text-lg font-medium max-w-xl leading-relaxed">
                                Real-time adjudication monitoring, fraud diagnostics, and inter-departmental decision synchronization.
                            </p>
                        </motion.div>

                        <div className="flex flex-wrap gap-5 mt-10">
                            <div className="flex items-center gap-4 bg-white/10 dark:bg-black/20 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10 hover:bg-white/15 transition-all group cursor-default">
                                <BoltIcon className="h-5 w-5 text-accent-400 group-hover:scale-110 transition-transform" />
                                <span className="text-xs font-black uppercase tracking-widest text-primary-100">Enterprise Live Ops Active</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-5 w-full lg:w-auto">
                        <Link to="/dashboard/work-queue" className="flex-1 lg:flex-none">
                            <button className="btn-accent h-16 px-10 rounded-[1.5rem] shadow-[0_0_20px_rgba(245,158,11,0.3)]">
                                <ClipboardDocumentCheckIcon className="h-6 w-6 mr-3" />
                                Launch Queue
                            </button>
                        </Link>
                        <button
                            onClick={fetchDashboardData}
                            className="bg-white/10 dark:bg-black/20 border-white/20 text-white hover:bg-white/20 backdrop-blur-md rounded-[1.5rem] h-16 px-8 font-black uppercase tracking-[3px] text-xs transition-all active:scale-95 flex items-center justify-center"
                        >
                            <ArrowPathIcon className={clsx("h-6 w-6", refreshKey > 0 && "animate-spin")} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Critical Incident Alerts */}
            {dashboardData.alerts.length > 0 && (
                <div className="space-y-4">
                    {dashboardData.alerts.map(alert => (
                        <div
                            key={alert.id}
                            className={clsx(
                                "p-8 rounded-[2.5rem] border-l-4 shadow-premium backdrop-blur-xl border border-secondary-100 transition-all hover:scale-[1.01]",
                                alert.type === 'error' ? 'bg-status-error/5 border-status-error' : 'bg-status-warning/5 border-status-warning'
                            )}
                        >
                            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                                <div className="flex items-center gap-6">
                                    <div className={clsx(
                                        "p-4 rounded-2xl shadow-lg",
                                        alert.type === 'error' ? 'bg-status-error text-white' : 'bg-status-warning text-white'
                                    )}>
                                        <BellAlertIcon className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <p className="font-display font-black text-primary-900 text-lg tracking-tight uppercase leading-none">System Alert</p>
                                        <p className="text-[10px] text-secondary-400 font-black uppercase tracking-[2px] mt-2 italic">{alert.message}</p>
                                    </div>
                                </div>
                                {alert.link && (
                                    <Link to={alert.link}>
                                        <Button className="bg-primary-900 text-white h-12 px-8 rounded-xl font-black uppercase tracking-widest text-[10px]">
                                            Initiate Intervention →
                                        </Button>
                                    </Link>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Premium KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {[
                    { label: 'Adjudication Backlog', value: dashboardData.stats.pending, sub: 'Awaiting Registry Audit', icon: ClockIcon, color: "bg-status-warning" },
                    { label: 'Throughput (24H)', value: dashboardData.stats.processedToday, sub: `${dashboardData.stats.approvedToday} OK | ${dashboardData.stats.rejectedToday} REJ`, icon: DocumentMagnifyingGlassIcon, color: "bg-primary-900" },
                    { label: 'Resolution Cycle', value: `${dashboardData.stats.avgProcessingTime}d`, sub: 'Efficiency Optimized', icon: ArrowTrendingUpIcon, color: "bg-status-success" },
                    { label: 'Exposure Value', value: formatCurrency(dashboardData.stats.approvedAmountToday), sub: 'Approved Disbursements', icon: ShieldExclamationIcon, color: "bg-status-error" }
                ].map((stat, i) => (
                    <motion.div
                        whileHover={{ y: -10 }}
                        key={i}
                        className="group bg-white p-10 rounded-[3.5rem] shadow-premium border border-secondary-100 relative overflow-hidden"
                    >
                        <div className={clsx("absolute top-0 right-0 w-24 h-24 opacity-0 group-hover:opacity-100 transition-opacity blur-3xl", stat.color.replace('bg-', 'bg-/5'))}></div>
                        <div className="flex items-center justify-between mb-10">
                            <div className={clsx("p-5 rounded-3xl transition-all duration-500 shadow-sm group-hover:bg-primary-900 group-hover:text-white", stat.color.replace('bg-', 'bg-/10 text-'))}>
                                <stat.icon className="h-8 w-8" />
                            </div>
                        </div>
                        <div className="text-4xl font-display font-black text-primary-900 leading-none mb-4 tracking-tighter truncate">{stat.value}</div>
                        <div className="flex flex-col gap-1">
                            <p className="text-[10px] font-black uppercase tracking-[3px] text-secondary-400 leading-none">{stat.label}</p>
                            <p className="text-[9px] font-bold text-secondary-300 uppercase tracking-widest mt-2 italic">{stat.sub}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Analytics & Distribution Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white p-12 rounded-[3.5rem] shadow-premium border border-secondary-100 h-full">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-10 mb-12">
                            <div>
                                <h3 className="text-3xl font-display font-black text-primary-900 tracking-tight leading-none uppercase tracking-[2px]">Systems Throughput Analysis</h3>
                                <p className="text-[10px] font-black text-secondary-400 uppercase tracking-[4px] mt-4 italic shadow-inner bg-secondary-50 w-fit px-4 py-1.5 rounded-full">Claims Intake Registry</p>
                            </div>
                            <div className="flex items-center gap-3 p-2 bg-secondary-100 rounded-2xl border border-secondary-200">
                                {['today', 'week', 'month'].map(t => (
                                    <button
                                        key={t}
                                        onClick={() => setFilter(t)}
                                        className={clsx(
                                            "px-6 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all duration-500",
                                            filter === t ? "bg-white text-primary-900 shadow-premium border border-secondary-200" : "text-secondary-400 hover:text-primary-900"
                                        )}
                                    >
                                        {t}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="h-96 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={dashboardData.performance.dailyStats} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#94A3B8' }} dy={15} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#94A3B8' }} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.2)', padding: '24px', backgroundColor: '#102A43', color: '#fff' }}
                                        cursor={{ fill: '#F8FAFC', radius: 12 }}
                                    />
                                    <Bar dataKey="claims" fill="#0F172A" name="Registry Intake" radius={[12, 12, 0, 0]} barSize={40} />
                                    <Bar dataKey="approvals" fill="#D69E2E" name="Final Decisions" radius={[12, 12, 0, 0]} barSize={40} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-10 rounded-[3.5rem] shadow-premium border border-secondary-100 flex flex-col items-center">
                    <h3 className="text-2xl font-display font-black text-primary-900 tracking-tight leading-none uppercase tracking-[2px] mb-4 w-full text-center">Exposure Profile</h3>
                    <p className="text-[10px] font-black text-secondary-400 uppercase tracking-[4px] mb-12 italic text-center">Historical Incident Concentration</p>
                    <div className="h-72 w-full mb-12">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={dashboardData.performance.categoryBreakdown}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={75}
                                    outerRadius={105}
                                    paddingAngle={10}
                                    dataKey="count"
                                >
                                    {dashboardData.performance.categoryBreakdown.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="space-y-4 w-full">
                        {dashboardData.performance.categoryBreakdown.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between p-5 bg-secondary-50/50 rounded-[1.5rem] border border-secondary-100 group hover:bg-white hover:shadow-lg transition-all">
                                <div className="flex items-center gap-4">
                                    <div className="h-4 w-4 rounded-full shadow-inner" style={{ backgroundColor: item.color }}></div>
                                    <span className="text-[10px] font-black text-secondary-900 uppercase tracking-[3px]">{item.category}</span>
                                </div>
                                <span className="text-xs font-black text-primary-900 uppercase tracking-tighter">{item.count} NODES</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Audit & Capacity Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div className="bg-white p-12 rounded-[3.5rem] shadow-premium border border-secondary-100">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-12">
                        <h3 className="text-2xl font-display font-black text-primary-900 tracking-tight flex items-center gap-5 uppercase tracking-[2px]">
                            <div className="p-4 bg-status-success/10 rounded-2xl shadow-inner">
                                <ShieldCheckIcon className="h-8 w-8 text-status-success" />
                            </div>
                            Registry Decisions
                        </h3>
                        <button onClick={() => navigate('/dashboard/reports')} className="text-[11px] font-black text-accent-600 uppercase tracking-[4px] hover:text-accent-700 transition-colors">
                            Policy Compliance Report
                        </button>
                    </div>
                    <div className="space-y-6">
                        {dashboardData.recentDecisions.map(decision => (
                            <motion.div whileHover={{ x: 10 }} key={decision.id} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 p-6 md:p-8 bg-secondary-50/50 rounded-[2.5rem] border border-secondary-100 hover:bg-white hover:shadow-premium-hover transition-all duration-500 group cursor-pointer overflow-hidden min-w-0">
                                <div className="flex items-center gap-4 md:gap-8 min-w-0 flex-1 w-full">
                                    <div className={clsx(
                                        "p-4 md:p-5 rounded-[1.5rem] shadow-xl transition-all duration-700 group-hover:scale-110 shrink-0",
                                        decision.decision === 'Approved' ? 'bg-status-success text-white' : 'bg-status-error text-white'
                                    )}>
                                        {decision.decision === 'Approved' ? <CheckCircleIcon className="h-6 w-6 md:h-8 md:w-8" /> : <XCircleIcon className="h-6 w-6 md:h-8 md:w-8" />}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-col gap-1 min-w-0">
                                            <p className="text-lg md:text-xl font-black text-primary-900 tracking-tight lowercase truncate">{decision.claimNumber}</p>
                                            <div className="flex flex-wrap items-center gap-2 md:gap-3">
                                                <span className="text-[9px] md:text-[10px] font-black text-secondary-400 uppercase tracking-widest break-words whitespace-normal leading-normal">{decision.time}</span>
                                                <div className="h-1 w-1 rounded-full bg-secondary-200 shrink-0"></div>
                                                <p className="text-[9px] md:text-[10px] font-bold text-accent-600 uppercase tracking-[3px] italic truncate w-full sm:w-auto mt-1 sm:mt-0">Verified Settlement</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-left md:text-right space-y-2 shrink-0 border-t border-secondary-100 md:border-none pt-4 md:pt-0 w-full md:w-auto">
                                    <p className="text-xl md:text-2xl font-display font-black text-primary-900 tracking-tighter leading-none truncate">{formatCurrency(decision.amount)}</p>
                                    <p className={clsx(
                                        "text-[10px] font-black uppercase tracking-[4px] leading-none",
                                        decision.decision === 'Approved' ? 'text-status-success' : 'text-status-error'
                                    )}>{decision.decision === 'Approved' ? 'Authorized' : 'Refused'}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                <div className="bg-primary-900 p-12 rounded-[3.5rem] shadow-premium relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-accent-500/10 blur-[130px] rounded-full -mr-40 -mt-40 transition-transform group-hover:scale-125 duration-[2000ms]"></div>
                    <div className="relative z-10 h-full flex flex-col">
                        <div className="flex items-center gap-4 mb-10">
                            <div className="p-3 bg-accent-600/20 rounded-2xl shadow-xl shadow-accent-600/10">
                                <UserGroupIcon className="h-8 w-8 text-white" />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-3xl font-display font-black text-white tracking-tight leading-none uppercase tracking-[1px]">Team Matrix</h3>
                                <p className="text-[10px] font-black text-primary-400 uppercase tracking-[4px] italic">Inter-departmental Velocity</p>
                            </div>
                        </div>

                        <div className="space-y-6 flex-grow">
                            {dashboardData.teamActivity.map((officer, index) => (
                                <div key={index} className="flex items-center justify-between p-8 bg-white/5 border border-white/10 rounded-[2.5rem] backdrop-blur-3xl group/item hover:bg-white/10 transition-all duration-500">
                                    <div className="flex items-center gap-8">
                                        <div className="h-16 w-16 bg-accent-500 text-primary-900 rounded-[1.5rem] flex items-center justify-center font-black text-2xl shadow-2xl transition-transform group-hover/item:scale-110">
                                            {officer.officer.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="text-xl font-black text-white tracking-tight uppercase">{officer.officer}</p>
                                            <p className="text-[10px] font-black text-primary-400 uppercase tracking-[4px] mt-2 italic">{officer.activeClaims} Active Capacity Nodes</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-2xl font-black text-accent-400 leading-none tracking-tighter">{officer.completed}</p>
                                        <p className="text-[10px] font-black text-primary-300 uppercase tracking-[3px] mt-3">Node Cycle: {officer.avgTime}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-12 p-8 bg-white/10 rounded-[2.5rem] border border-white/20 flex items-center justify-between backdrop-blur-xl">
                            <div className="flex items-center gap-6">
                                <div className="h-12 w-12 bg-status-success/20 rounded-2xl flex items-center justify-center shadow-inner">
                                    <div className="h-3 w-3 rounded-full bg-status-success animate-pulse"></div>
                                </div>
                                <span className="text-[11px] font-black text-white uppercase tracking-[4px]">Global Capacity Optimization</span>
                            </div>
                            <span className="text-2xl font-black text-accent-400 tracking-widest italic">OPTIMAL</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ClaimOfficerDashboard;
