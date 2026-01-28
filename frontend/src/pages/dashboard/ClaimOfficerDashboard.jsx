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
    ArrowPathIcon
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
            toast.error("Unable to load claims overview");

            // Fallback data
            setDashboardData({
                stats: {
                    pending: 18,
                    approved: 156,
                    rejected: 12,
                    today: 8,
                    escalated: 5,
                    avgProcessingTime: 2.5,
                    fraudSuspected: 3,
                    totalAmountProcessed: 4500000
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
                        { category: 'Motor', count: 65, color: '#0088FE' },
                        { category: 'Property', count: 28, color: '#00C49F' },
                        { category: 'Health', count: 15, color: '#FFBB28' },
                        { category: 'Travel', count: 12, color: '#FF8042' }
                    ]
                },
                recentDecisions: [
                    { id: 1, claimNumber: 'CLM-2023-240', decision: 'Approved', officer: 'Officer A', time: '10:30 AM', amount: 75000 },
                    { id: 2, claimNumber: 'CLM-2023-241', decision: 'Rejected', officer: 'Officer B', time: '11:15 AM', amount: 45000 },
                    { id: 3, claimNumber: 'CLM-2023-242', decision: 'Approved', officer: 'Officer C', time: '1:45 PM', amount: 120000 }
                ],
                alerts: [
                    { id: 1, type: 'warning', message: '3 high-priority claims awaiting review', link: '/dashboard/work-queue' },
                    { id: 2, type: 'error', message: '1 claim escalated to fraud department', link: '/dashboard/work-queue' }
                ],
                teamActivity: [
                    { officer: 'Officer A', activeClaims: 5, completed: 12, avgTime: '2.1h' },
                    { officer: 'Officer B', activeClaims: 3, completed: 8, avgTime: '3.2h' },
                    { officer: 'Officer C', activeClaims: 7, completed: 15, avgTime: '1.8h' }
                ]
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();

        if (autoRefresh) {
            const interval = setInterval(() => {
                setRefreshKey(prev => prev + 1);
            }, 60000); // Auto-refresh every minute

            return () => clearInterval(interval);
        }
    }, [filter, autoRefresh]);

    useEffect(() => {
        if (refreshKey > 0) {
            fetchDashboardData();
        }
    }, [refreshKey]);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-ET', {
            style: 'currency',
            currency: 'ETB',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    if (loading) {
        return <LoadingSpinner message="Loading operations overview..." />;
    }

    return (
        <div className="space-y-8 font-sans animate-fade-in pb-10">
            {/* Header */}
            <div className="bg-slate-900 p-8 rounded-3xl text-white shadow-2xl relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-transparent pointer-events-none"></div>
                <div className="relative z-10">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                            <h1 className="text-3xl md:text-4xl font-extrabold mb-2 tracking-tight">Claims Operations Overview</h1>
                            <p className="text-slate-400 text-lg">System-wide performance monitoring and claims health diagnostics.</p>
                            <div className="flex items-center gap-4 mt-4 text-xs font-bold uppercase tracking-widest text-slate-500">
                                <span className="flex items-center gap-2 bg-white/5 py-1 px-3 rounded-full">
                                    <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse"></div>
                                    Live Ops Active
                                </span>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <Link to="/dashboard/work-queue">
                                <Button className="bg-primary-600 hover:bg-primary-700 text-white border-none shadow-lg shadow-primary-900/20 py-6 px-10">
                                    Open Work Queue
                                </Button>
                            </Link>
                            <Button
                                variant="outline"
                                className="border-white/10 text-white hover:bg-white/5"
                                onClick={fetchDashboardData}
                            >
                                <ArrowPathIcon className={`h-4 w-4 mr-2 ${autoRefresh ? 'animate-spin' : ''}`} />
                                Refresh Report
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Alerts */}
            {dashboardData.alerts.length > 0 && (
                <div className="space-y-2">
                    {dashboardData.alerts.map(alert => (
                        <div key={alert.id} className={`p-4 rounded-xl border-l-4 shadow-sm ${alert.type === 'warning' ? 'bg-yellow-50 border-yellow-500' :
                            alert.type === 'error' ? 'bg-red-50 border-red-500' :
                                'bg-blue-50 border-blue-500'
                            }`}>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <BellAlertIcon className={`h-5 w-5 ${alert.type === 'warning' ? 'text-yellow-600' :
                                        alert.type === 'error' ? 'text-red-600' : 'text-blue-600'
                                        }`} />
                                    <span className="font-bold text-slate-800">{alert.message}</span>
                                </div>
                                {alert.link && (
                                    <Link to={alert.link} className="text-primary-600 hover:underline font-bold text-xs uppercase tracking-widest">
                                        Take Action →
                                    </Link>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="p-6 border-l-4 border-yellow-500 shadow-sm">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pending Adjudication</p>
                    <h3 className="text-3xl font-black text-slate-900 mt-2">{dashboardData.stats.pending}</h3>
                    <p className="text-xs text-slate-500 mt-1 italic">Awaiting initial review</p>
                </Card>

                <Card className="p-6 border-l-4 border-blue-500 shadow-sm">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Processed Today</p>
                    <h3 className="text-3xl font-black text-slate-900 mt-2">{dashboardData.stats.processedToday}</h3>
                    <div className="flex gap-3 mt-2">
                        <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded">{dashboardData.stats.approvedToday} Appr.</span>
                        <span className="text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">{dashboardData.stats.rejectedToday} Rej.</span>
                    </div>
                </Card>

                <Card className="p-6 border-l-4 border-green-500 shadow-sm">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Avg Cycle Time</p>
                    <h3 className="text-3xl font-black text-slate-900 mt-2">{dashboardData.stats.avgProcessingTime}d</h3>
                    <p className="text-xs text-green-600 mt-1 font-bold">↓ 12% vs last week</p>
                </Card>

                <Card className="p-6 border-l-4 border-red-500 shadow-sm">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Exposure Risk</p>
                    <h3 className="text-3xl font-black text-slate-900 mt-2 truncate">{formatCurrency(dashboardData.stats.approvedAmountToday)}</h3>
                    <p className="text-xs text-rose-600 mt-1 font-bold">Today's settlements</p>
                </Card>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <Card className="p-6 h-full shadow-sm">
                        <div className="flex justify-between items-center mb-8">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">Throughput Analysis</h3>
                                <p className="text-xs text-slate-500">Claims intake vs approvals (last 7 days)</p>
                            </div>
                            <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
                                {['today', 'week', 'month'].map(time => (
                                    <button
                                        key={time}
                                        onClick={() => setFilter(time)}
                                        className={`px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-md transition-all ${filter === time
                                            ? 'bg-white text-slate-900 shadow-sm'
                                            : 'text-slate-500 hover:text-slate-700'
                                            }`}
                                    >
                                        {time}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="h-80 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={dashboardData.performance.dailyStats}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#64748b' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#64748b' }} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                        cursor={{ fill: '#f8fafc' }}
                                    />
                                    <Bar dataKey="claims" fill="#0f172a" name="Incoming Claims" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="approvals" fill="#3b82f6" name="Decisions Made" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </div>

                <Card className="p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-900 mb-2">Loss Concentration</h3>
                    <p className="text-xs text-slate-500 mb-6">Distribution by incident type</p>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={dashboardData.performance.categoryBreakdown}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={90}
                                    paddingAngle={5}
                                    dataKey="count"
                                >
                                    {dashboardData.performance.categoryBreakdown.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="space-y-2 mt-4">
                        {dashboardData.performance.categoryBreakdown.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between text-xs">
                                <div className="flex items-center gap-2">
                                    <div className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                                    <span className="font-bold text-slate-700">{item.category}</span>
                                </div>
                                <span className="font-medium text-slate-500">{item.count} items</span>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>

            {/* Bottom Grid: Decisions and Team */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card className="p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                        <CheckCircleIcon className="h-5 w-5 text-green-500" />
                        Audit Final Decisions
                    </h3>
                    <div className="space-y-4">
                        {dashboardData.recentDecisions.map(decision => (
                            <div key={decision.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:bg-white hover:shadow-md transition-all">
                                <div className="flex items-center gap-4">
                                    <div className={`p-2 rounded-xl ${decision.decision === 'Approved' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                        {decision.decision === 'Approved' ? <CheckCircleIcon className="h-5 w-5" /> : <XCircleIcon className="h-5 w-5" />}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <p className="font-bold text-slate-900">{decision.claimNumber}</p>
                                            <span className="text-[10px] text-slate-400 font-bold uppercase">{decision.time}</span>
                                        </div>
                                        <p className="text-xs text-slate-500">Adjudicator: <span className="font-bold">{decision.officer}</span></p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-black text-slate-900">{formatCurrency(decision.amount)}</p>
                                    <p className={`text-[10px] font-black uppercase tracking-widest ${decision.decision === 'Approved' ? 'text-green-600' : 'text-red-600'}`}>{decision.decision}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <Link to="/dashboard/reports" className="block text-center mt-6 text-xs font-black text-primary-600 uppercase tracking-widest hover:underline">
                        Generate Operations Report
                    </Link>
                </Card>

                <Card className="p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-900 mb-2">Team Capacity</h3>
                    <p className="text-xs text-slate-500 mb-6">Real-time officer workload distribution</p>
                    <div className="space-y-4">
                        {dashboardData.teamActivity.map((officer, index) => (
                            <div key={index} className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-2xl shadow-sm">
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 bg-slate-900 text-white rounded-xl flex items-center justify-center font-bold text-sm">
                                        {officer.officer.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-900">{officer.officer}</p>
                                        <p className="text-xs text-slate-500">{officer.activeClaims} Claims in Queue</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-black text-slate-900">{officer.completed} settlements</p>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">SPD: {officer.avgTime}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default ClaimOfficerDashboard;
