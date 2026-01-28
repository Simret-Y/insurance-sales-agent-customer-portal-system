import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import {
    ShieldCheckIcon,
    DocumentMagnifyingGlassIcon,
    ExclamationCircleIcon,
    ChartBarIcon,
    UserGroupIcon,
    ClockIcon,
    CheckBadgeIcon,
    XCircleIcon,
    ClipboardDocumentCheckIcon,
    ArrowPathIcon
} from "@heroicons/react/24/outline";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import moment from "moment";

const UnderwriterDashboard = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [dashboardData, setDashboardData] = useState({
        stats: {
            pendingReview: 0,
            approvedToday: 0,
            rejectedToday: 0,
            avgTurnaround: "0h",
            lossRatio: "0%",
            riskExposure: "ETB 0"
        },
        pendingPolicies: [],
        highRiskAlerts: [],
        portfolioDistribution: []
    });

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const [statsRes, policiesRes] = await Promise.all([
                api.get("/policies/analytics?period=day"),
                // Fetch all pending types for the table
                api.get("/policies/search?status=under_review,referred,quoted,pending_payment&limit=10")
            ]);

            const analytics = statsRes.data.analytics;
            const summary = analytics?.summary || {};
            const groupBy = analytics?.groupBy || [];

            // Calculate distribution percentages
            const totalCount = summary.totalPolicies || 1;
            const distribution = groupBy.map(item => ({
                name: item._id?.replace('_', ' ').toUpperCase() || 'OTHER',
                count: item.count,
                percentage: Math.round((item.count / totalCount) * 100),
                premium: item.totalPremium
            }));

            setDashboardData({
                stats: {
                    pendingReview: summary.pendingReview || 0,
                    approvedToday: summary.approvedToday || 0,
                    rejectedToday: summary.rejectedToday || 0,
                    avgTurnaround: summary.avgTurnaround || "0h",
                    lossRatio: summary.lossRatio || "0%",
                    riskExposure: new Intl.NumberFormat('en-ET', { style: 'currency', currency: 'ETB', maximumFractionDigits: 0 }).format(summary.totalRiskExposure || 0)
                },
                pendingPolicies: policiesRes.data.policies || [],
                highRiskAlerts: analytics?.highRiskAlerts || [],
                portfolioDistribution: distribution
            });
        } catch (error) {
            console.error("Dashboard load error", error);
            toast.error("Unable to load real-time underwriting data");
        } finally {
            setLoading(false);
        }
    };

    const [isSeeding, setIsSeeding] = useState(false);

    const seedDemoData = async () => {
        try {
            setIsSeeding(true);
            const clientsRes = await api.get('/users/search?role=customer&limit=5');
            const clients = clientsRes.data.data || [];
            if (clients.length === 0) {
                toast.warn("Please create some customer accounts first to seed policies.");
                return;
            }

            const lobSamples = ['motor', 'property', 'life', 'medical'];
            const statuses = ['under_review', 'referred', 'quoted', 'active'];

            for (let i = 0; i < 6; i++) {
                const lob = lobSamples[i % lobSamples.length];
                const status = statuses[i % statuses.length];
                const client = clients[i % clients.length];

                await api.post('/policies', {
                    lineOfBusiness: lob,
                    productName: `${lob.charAt(0).toUpperCase() + lob.slice(1)} Protection Plus`,
                    sumInsured: 500000 * (i + 1),
                    customerId: client._id,
                    status: status,
                    riskDetails: {
                        make: 'Toyota',
                        model: 'Corolla',
                        yearOfManufacture: 2022,
                        usage: 'private',
                        propertyType: 'residential',
                        constructionType: 'concrete',
                        location: { city: 'Addis Ababa', region: 'Addis' }
                    }
                });
            }
            toast.success("Demo underwriting portfolio generated!");
            fetchDashboardData();
        } catch (error) {
            console.error(error);
            toast.error("Failed to seed demo data");
        } finally {
            setIsSeeding(false);
        }
    };

    if (loading) return <LoadingSpinner message="Loading Underwriter Portal..." />;

    return (
        <div className="space-y-8 animate-fade-in font-sans pb-10 text-slate-800">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-4xl font-black tracking-tight text-slate-900 font-heading">
                        Risk Control <span className="text-primary-600">Dashboard</span>
                    </h1>
                    <p className="text-slate-500 mt-1 font-medium italic">Portfolio exposure and underwriting workstream.</p>
                </div>
                <div className="flex gap-3">
                    {dashboardData.pendingPolicies.length === 0 && (
                        <Button
                            variant="outline"
                            onClick={seedDemoData}
                            isLoading={isSeeding}
                            className="border-primary-200 text-primary-700 hover:bg-primary-50"
                        >
                            Generate Sample Data
                        </Button>
                    )}
                    <Button variant="outline" onClick={fetchDashboardData} className="px-6 border-slate-300">
                        <ArrowPathIcon className="h-4 w-4 mr-2" />
                        Refresh
                    </Button>
                    <Link to="/dashboard/risk-assessment">
                        <Button className="bg-slate-900 text-white hover:bg-black px-6 shadow-xl shadow-slate-900/20">
                            Risk Assessment
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Link to="/dashboard/policies?status=under_review,referred,quoted,pending_payment" className="group">
                    <Card className="p-6 border-t-4 border-blue-600 hover:shadow-2xl transition-all h-full bg-slate-900 text-white">
                        <div className="flex flex-col gap-4">
                            <div className="p-4 bg-blue-600 rounded-2xl w-fit shadow-lg shadow-blue-600/30">
                                <DocumentMagnifyingGlassIcon className="h-8 w-8 text-white" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-blue-300 uppercase tracking-[0.2em] mb-1">Live Queue</p>
                                <p className="text-4xl font-black tracking-tighter">{dashboardData.stats.pendingReview}</p>
                                <p className="text-xs text-blue-200/60 mt-2 font-medium">Awaiting decisioning</p>
                            </div>
                        </div>
                    </Card>
                </Link>

                <Link to="/dashboard/policies?status=active" className="group">
                    <Card className="p-6 border-t-4 border-emerald-500 hover:shadow-2xl transition-all h-full">
                        <div className="flex flex-col gap-4">
                            <div className="p-4 bg-emerald-100 rounded-2xl w-fit text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                                <CheckBadgeIcon className="h-8 w-8" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Approved 24H</p>
                                <p className="text-4xl font-black text-slate-900 tracking-tighter">{dashboardData.stats.approvedToday}</p>
                                <p className="text-xs text-emerald-600 mt-2 font-bold">+12% from average</p>
                            </div>
                        </div>
                    </Card>
                </Link>

                <Link to="/dashboard/policies?status=rejected" className="group">
                    <Card className="p-6 border-t-4 border-rose-500 hover:shadow-2xl transition-all h-full">
                        <div className="flex flex-col gap-4">
                            <div className="p-4 bg-rose-100 rounded-2xl w-fit text-rose-600 group-hover:bg-rose-600 group-hover:text-white transition-colors">
                                <XCircleIcon className="h-8 w-8" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Declined 24H</p>
                                <p className="text-4xl font-black text-slate-900 tracking-tighter">{dashboardData.stats.rejectedToday}</p>
                                <p className="text-xs text-rose-600 mt-2 font-bold">Standard variance</p>
                            </div>
                        </div>
                    </Card>
                </Link>

                <Card className="p-6 border-t-4 border-amber-500 h-full">
                    <div className="flex flex-col gap-4">
                        <div className="p-4 bg-amber-100 rounded-2xl w-fit text-amber-600">
                            <ClockIcon className="h-8 w-8" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Avg Efficiency</p>
                            <p className="text-4xl font-black text-slate-900 tracking-tighter">{dashboardData.stats.avgTurnaround}</p>
                            <p className="text-xs text-slate-500 mt-2 font-medium">Process completion time</p>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Main Content Split */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Insights Section */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="p-6 border-slate-200">
                        <h3 className="text-lg font-bold text-slate-900 mb-6">Business Portfolio Distribution</h3>
                        <div className="space-y-4">
                            {dashboardData.portfolioDistribution.length > 0 ? (
                                dashboardData.portfolioDistribution.map((item, idx) => (
                                    <div key={idx} className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="font-bold text-slate-700">{item.name}</span>
                                            <span className="text-slate-500">{item.percentage}% ({item.count} policies)</span>
                                        </div>
                                        <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                                            <div
                                                className={`h-full transition-all duration-1000 ${idx === 0 ? 'bg-blue-600' : idx === 1 ? 'bg-indigo-500' : 'bg-slate-400'
                                                    }`}
                                                style={{ width: `${item.percentage}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="h-48 flex items-center justify-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                                    <div className="text-center">
                                        <ChartBarIcon className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                                        <p className="text-sm text-slate-500">Portfolio data unavailable</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </Card>

                    <Card className="p-0 overflow-hidden shadow-sm border-slate-200">
                        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                            <h3 className="font-bold text-slate-900">Work Queue (Pending Review)</h3>
                            <Link to="/dashboard/policies?status=under_review" className="text-xs font-bold text-primary-600 hover:underline tracking-tight">View All</Link>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                                    <tr>
                                        <th className="px-6 py-3">Policy / Holder</th>
                                        <th className="px-6 py-3">Lob</th>
                                        <th className="px-6 py-3">Sum Insured</th>
                                        <th className="px-6 py-3">Status</th>
                                        <th className="px-6 py-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {dashboardData.pendingPolicies.length > 0 ? (
                                        dashboardData.pendingPolicies.map((p) => (
                                            <tr key={p._id} className="hover:bg-slate-50/50 transition-colors group">
                                                <td className="px-6 py-4">
                                                    <p className="font-bold text-slate-900 text-sm">{p.policyNumber}</p>
                                                    <p className="text-xs text-slate-500">{p.customerId?.fullName || 'Walk-in Customer'}</p>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-xs font-medium text-slate-600 uppercase tracking-tighter">{p.lineOfBusiness}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <p className="text-xs font-black text-slate-700">ETB {p.sumInsured?.toLocaleString()}</p>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${p.status === 'referred' ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600'
                                                        }`}>
                                                        {p.status?.replace('_', ' ')}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <Link to={`/dashboard/policies/${p._id}`}>
                                                        <Button variant="outline" size="sm" className="h-8 text-[10px] font-black">
                                                            Review
                                                        </Button>
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-12 text-center text-slate-400 italic text-sm">
                                                No policies currently awaiting review.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>

                {/* Sidebar Summary */}
                <div className="space-y-6">
                    {/* High Risk Alerts */}
                    <Card className="p-6 border-l-4 border-red-500 shadow-md">
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <ExclamationCircleIcon className="h-5 w-5 text-red-500" />
                            Risk Alerts
                        </h3>
                        <div className="space-y-4">
                            {dashboardData.highRiskAlerts.length > 0 ? (
                                dashboardData.highRiskAlerts.map((alert) => (
                                    <div key={alert.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100 hover:border-red-100 transition-colors group">
                                        <div className="flex justify-between items-start">
                                            <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${alert.type === 'critical' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                                                }`}>
                                                {alert.type}
                                            </span>
                                            <span className="text-[10px] font-bold text-slate-400 font-mono">{alert.policyRef}</span>
                                        </div>
                                        <p className="text-xs font-bold text-slate-700 mt-2 line-clamp-2">{alert.message}</p>
                                        <div className="flex justify-between items-center mt-3 pt-2 border-t border-slate-200/50">
                                            <span className="text-[10px] font-black text-slate-900">ETB {alert.amount?.toLocaleString()}</span>
                                            <Link to={`/dashboard/policies/${alert.id}`} className="text-[10px] font-black text-red-600 hover:underline">ASSESS →</Link>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-xs text-slate-400 italic text-center py-4">No active high-risk alerts.</p>
                            )}
                        </div>
                    </Card>

                    <Card className="p-6 border-slate-200">
                        <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                            <ChartBarIcon className="h-5 w-5 text-primary-600" />
                            Market Insights
                        </h3>
                        <div className="space-y-6">
                            <div>
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-slate-500 font-medium">Portfolio Loss Ratio</span>
                                    <span className="font-bold text-slate-900">{dashboardData.stats.lossRatio}</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                                    <div className="bg-primary-500 h-2 rounded-full transition-all duration-1000" style={{ width: dashboardData.stats.lossRatio }}></div>
                                </div>
                                <p className="text-[10px] text-slate-400 mt-2 italic">Based on latest claims assessment</p>
                            </div>

                            <div className="pt-4 border-t border-slate-100">
                                <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">Total Risk Exposure</p>
                                <p className="text-2xl font-black text-slate-900">{dashboardData.stats.riskExposure}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-[10px] text-green-600 font-bold bg-green-50 px-2 py-0.5 rounded">↑ 12.4%</span>
                                    <span className="text-[10px] text-slate-400">vs last month</span>
                                </div>
                            </div>

                            <Link to="/dashboard/risk-assessment" className="block">
                                <Button className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3">
                                    Assess Pending Risks
                                </Button>
                            </Link>
                        </div>
                    </Card>

                    <Card className="p-6 bg-slate-50 border-slate-200">
                        <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Quick Links</h4>
                        <div className="space-y-3">
                            <Link to="/dashboard/claims" className="block text-sm font-medium text-slate-700 hover:text-primary-600 flex items-center gap-2">
                                <ClipboardDocumentCheckIcon className="h-4 w-4" /> Claims Audit
                            </Link>
                            <Link to="/dashboard/reports" className="block text-sm font-medium text-slate-700 hover:text-primary-600 flex items-center gap-2">
                                <ChartBarIcon className="h-4 w-4" /> Comprehensive Reports
                            </Link>
                            <Link to="/dashboard/policies" className="block text-sm font-medium text-slate-700 hover:text-primary-600 flex items-center gap-2">
                                <DocumentMagnifyingGlassIcon className="h-4 w-4" /> Policy Registry
                            </Link>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default UnderwriterDashboard;
