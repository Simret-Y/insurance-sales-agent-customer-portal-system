import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import Card from "../../components/common/Card";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import {
    CurrencyDollarIcon,
    ArrowTrendingUpIcon,
    ArrowTrendingDownIcon,
    ClockIcon,
    BanknotesIcon,
    UserGroupIcon,
    ShieldCheckIcon
} from "@heroicons/react/24/outline";
import moment from "moment";

const FinanceOverview = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [recentLogs, setRecentLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOverviewData = async () => {
            try {
                setLoading(true);
                const [statsRes, logsRes] = await Promise.all([
                    api.get('/reports/stats-summary'),
                    api.get('/reports/financial-logs')
                ]);

                setStats(statsRes.data);
                setRecentLogs(logsRes.data.logs || []);
            } catch (error) {
                console.error("Failed to fetch finance overview", error);
            } finally {
                setLoading(false);
            }
        };

        fetchOverviewData();
    }, []);

    if (loading) return <LoadingSpinner message="Loading finance overview..." />;

    return (
        <div className="space-y-8 animate-fade-in p-2">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-black text-gray-900">Finance Overview</h1>
                <p className="text-gray-500 mt-1">Snapshot of company's financial health and recent disbursements.</p>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="p-6 bg-gradient-to-br from-indigo-600 to-blue-700 text-white border-none shadow-xl">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-indigo-100 text-[10px] font-black uppercase tracking-widest mb-1">Total Revenue (GWP)</p>
                            <h3 className="text-2xl font-black">ETB {stats?.gwpGrowth?.raw?.toLocaleString() || '0'}</h3>
                        </div>
                        <div className="bg-white/20 p-2 rounded-lg">
                            <CurrencyDollarIcon className="h-6 w-6" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center gap-1 text-[10px] font-bold bg-white/10 w-fit px-2 py-1 rounded-full">
                        {stats?.gwpGrowth?.trend === 'up' ? <ArrowTrendingUpIcon className="h-3 w-3" /> : <ArrowTrendingDownIcon className="h-3 w-3" />}
                        {stats?.gwpGrowth?.value} growth
                    </div>
                </Card>

                <Card className="p-6 border-none shadow-lg bg-white">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">Loss Ratio</p>
                            <h3 className="text-2xl font-black text-rose-600">{stats?.lossRatio?.value || '0.0%'}</h3>
                        </div>
                        <div className="bg-rose-50 p-2 rounded-lg">
                            <ShieldCheckIcon className="h-6 w-6 text-rose-600" />
                        </div>
                    </div>
                    <p className="text-[10px] text-gray-500 mt-4 font-medium italic">Target: Under 65%</p>
                </Card>

                <Card className="p-6 border-none shadow-lg bg-white">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">Total Claims Paid</p>
                            <h3 className="text-2xl font-black text-gray-900">ETB {stats?.lossRatio?.raw?.toLocaleString() || '0'}</h3>
                        </div>
                        <div className="bg-gray-50 p-2 rounded-lg">
                            <BanknotesIcon className="h-6 w-6 text-gray-600" />
                        </div>
                    </div>
                    <p className="text-[10px] text-gray-500 mt-4 font-medium">Actual disbursements this month</p>
                </Card>

                <Card className="p-6 border-none shadow-lg bg-white">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">New Policies</p>
                            <h3 className="text-2xl font-black text-indigo-600">{stats?.newPolicies?.value || '0'}</h3>
                        </div>
                        <div className="bg-indigo-50 p-2 rounded-lg">
                            <UserGroupIcon className="h-6 w-6 text-indigo-600" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full w-fit">
                        <ArrowTrendingUpIcon className="h-3 w-3" />
                        Active Acquisition
                    </div>
                </Card>
            </div>

            {/* Action Required Quick Glance */}
            <div className="bg-white rounded-[2rem] p-8 border border-gray-100 shadow-xl shadow-indigo-600/5">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                    <div>
                        <h2 className="text-2xl font-black text-gray-900 tracking-tight">Settlement Command Center</h2>
                        <p className="text-gray-500 text-sm font-medium">Items awaiting your authorization</p>
                    </div>
                    <button
                        onClick={() => window.location.href = '/dashboard/finance-hub'}
                        className="px-6 py-3 bg-gray-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-gray-800 transition-all hover:scale-105"
                    >
                        Enter Finance Hub
                    </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Policy Activations', count: stats?.pendingActions?.policies || 0, icon: ShieldCheckIcon, color: 'emerald', sub: 'Payment Verifications' },
                        { label: 'Claim Payouts', count: stats?.pendingActions?.claims || 0, icon: BanknotesIcon, color: 'rose', sub: 'Settlement Requests' },
                        { label: 'Agent Commissions', count: stats?.pendingActions?.commissions || 0, icon: CurrencyDollarIcon, color: 'indigo', sub: 'Requested Payouts' },
                        { label: 'Referral Rewards', count: stats?.pendingActions?.referrals || 0, icon: UserGroupIcon, color: 'amber', sub: 'Program Rewards' },
                    ].map((item, idx) => (
                        <div key={idx} className="p-6 rounded-[1.5rem] bg-gray-50/50 hover:bg-white border border-transparent hover:border-gray-200 transition-all group overflow-hidden relative">
                            <div className={`p-3 bg-${item.color}-100 rounded-xl w-fit mb-4 group-hover:scale-110 transition-transform`}>
                                <item.icon className={`h-6 w-6 text-${item.color}-600`} />
                            </div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">{item.label}</p>
                            <h4 className="text-3xl font-black text-gray-900">{item.count}</h4>
                            <p className="text-[10px] font-bold text-gray-500 mt-2 uppercase tracking-tight">{item.sub}</p>
                            {item.count > 0 && <span className="absolute top-4 right-4 h-2 w-2 rounded-full bg-rose-500 animate-pulse"></span>}
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Activity Feed */}
                <Card className="lg:col-span-2 p-6 shadow-sm border-gray-100">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-lg font-black text-gray-900 flex items-center gap-2">
                            <ClockIcon className="h-5 w-5 text-gray-400" />
                            Recent Financial Actions
                        </h3>
                    </div>

                    <div className="space-y-6">
                        {recentLogs.length > 0 ? recentLogs.map((log) => (
                            <div key={log.id} className="flex items-center justify-between group">
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 bg-gray-50 rounded-xl flex items-center justify-center group-hover:bg-primary-50 transition-colors">
                                        <BanknotesIcon className="h-5 w-5 text-gray-400 group-hover:text-primary-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-gray-900">{log.action}</p>
                                        <p className="text-[10px] text-gray-500">By {log.manager} • {moment(log.date).fromNow()}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-black text-gray-900">ETB {log.amount.toLocaleString()}</p>
                                    <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${log.type === 'claim' ? 'bg-rose-100 text-rose-700' :
                                        log.type === 'commission' ? 'bg-indigo-100 text-indigo-700' :
                                            'bg-emerald-100 text-emerald-700'
                                        }`}>
                                        {log.type || 'PAYMENT'}
                                    </span>
                                </div>
                            </div>
                        )) : (
                            <div className="py-20 text-center text-gray-400 italic">No recent financial logs found.</div>
                        )}
                    </div>
                </Card>

                {/* Quick Actions / Summary Card */}
                <div className="space-y-6">
                    <Card className="p-6 bg-gray-900 text-white border-none shadow-2xl">
                        <h4 className="text-sm font-black uppercase tracking-widest text-gray-400 mb-4">Liquidity Summary</h4>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center pb-4 border-b border-white/10">
                                <span className="text-xs text-gray-400">Total Premium Collected</span>
                                <span className="text-xs font-bold">ETB {stats?.liquidity?.totalPremiumCollected?.toLocaleString() || '0'}</span>
                            </div>
                            <div className="flex justify-between items-center pb-4 border-b border-white/10">
                                <span className="text-xs text-gray-400">Pending Settlements</span>
                                <span className="text-xs font-bold text-rose-400">ETB {stats?.liquidity?.pendingSettlements?.toLocaleString() || '0'}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-gray-400">Net Surplus</span>
                                <span className="text-xs font-bold text-emerald-400">ETB {stats?.liquidity?.netSurplus?.toLocaleString() || '0'}</span>
                            </div>
                        </div>
                    </Card>

                    <Card className="p-6 border-dashed border-2 border-gray-200 bg-gray-50/50">
                        <h4 className="text-sm font-bold text-gray-900 mb-2">Internal Note</h4>
                        <p className="text-xs text-gray-500 leading-relaxed italic">
                            "{stats?.internalNote || "Reconciliation period in progress."}"
                        </p>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default FinanceOverview;
