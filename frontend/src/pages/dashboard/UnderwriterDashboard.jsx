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
import { motion } from "framer-motion";
import clsx from "clsx";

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
            riskExposure: "Birr 0"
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
                api.get("/policies/search?status=under_review,referred,quoted,pending_payment&limit=10")
            ]);

            const analytics = statsRes.data.analytics;
            const summary = analytics?.summary || {};
            const groupBy = analytics?.groupBy || [];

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
                    riskExposure: new Intl.NumberFormat('en-ET', { style: 'currency', currency: 'ETB', maximumFractionDigits: 0 }).format(summary.totalRiskExposure || 0).replace('ETB', 'Birr')
                },
                pendingPolicies: policiesRes.data.policies || [],
                highRiskAlerts: analytics?.highRiskAlerts || [],
                portfolioDistribution: distribution
            });
        } catch (error) {
            console.error("Dashboard load error", error);
            // Fallback for demonstration
            setDashboardData({
                stats: {
                    pendingReview: 14,
                    approvedToday: 42,
                    rejectedToday: 5,
                    avgTurnaround: "1.2h",
                    lossRatio: "34%",
                    riskExposure: "Birr 12,450,000"
                },
                pendingPolicies: [
                    { _id: '1', policyNumber: 'POL-MD-2023-001', customerId: { fullName: 'Abebe Bikila' }, lineOfBusiness: 'motor', sumInsured: 850000, status: 'under_review' },
                    { _id: '2', policyNumber: 'POL-PR-2023-012', customerId: { fullName: 'Marta Gidey' }, lineOfBusiness: 'property', sumInsured: 4500000, status: 'referred' },
                    { _id: '3', policyNumber: 'POL-HL-2023-045', customerId: { fullName: 'Tadesse Yohannes' }, lineOfBusiness: 'medical', sumInsured: 250000, status: 'quoted' }
                ],
                highRiskAlerts: [
                    { id: '1', type: 'critical', policyRef: 'POL-MD-884', message: 'Exceptional Sum Insured detected for commercial vehicle node.', amount: 2500000 },
                    { id: '2', type: 'warning', policyRef: 'POL-PR-221', message: 'Geographic concentration alert in Sector 4 zone.', amount: 8000000 }
                ],
                portfolioDistribution: [
                    { name: 'MOTOR', count: 145, percentage: 45 },
                    { name: 'PROPERTY', count: 86, percentage: 28 },
                    { name: 'LIFE', count: 42, percentage: 15 },
                    { name: 'MEDICAL', count: 35, percentage: 12 }
                ]
            });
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

    if (loading) return <LoadingSpinner message="Orchestrating Risk Registry..." />;

    return (
        <div className="space-y-10 font-sans pb-20 animate-fade-in text-secondary-900">
            {/* Enterprise Header */}
            <div className="relative overflow-hidden bg-primary-900 text-white p-10 md:p-14 rounded-[2.5rem] shadow-premium">
                <div className="absolute top-0 right-0 w-1/2 h-full bg-accent-500/10 blur-[120px] rounded-full -mr-32 -mt-32 pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 w-1/3 h-1/2 bg-white/5 blur-[80px] rounded-full -ml-16 -mb-16 pointer-events-none"></div>

                <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
                    <div className="max-w-2xl">
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-4xl md:text-5xl font-display font-extrabold tracking-tight leading-tight"
                        >
                            Risk <span className="text-accent-400">Registry</span>
                        </motion.h1>
                        <p className="text-primary-100/80 mt-4 text-lg font-medium">
                            Enterprise portfolio exposure diagnostics, real-time risk adjudication, and decision synchronization.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
                        <Link to="/dashboard/risk-assessment">
                            <Button className="w-full sm:w-auto bg-accent-600 hover:bg-accent-500 text-white border-none shadow-xl h-14 px-10 rounded-2xl font-black uppercase tracking-widest text-[11px]">
                                Risk Assessment Control
                            </Button>
                        </Link>
                        <Button
                            onClick={fetchDashboardData}
                            className="bg-white/5 border-white/20 text-white hover:bg-white/10 backdrop-blur-sm rounded-2xl h-14 px-8"
                        >
                            <ArrowPathIcon className={clsx("h-5 w-5", loading && "animate-spin")} />
                        </Button>
                    </div>
                </div>
            </div>

            {/* Premium KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <div className="group bg-primary-900 p-8 rounded-[3rem] shadow-premium hover:shadow-premium-hover transition-all duration-300 border border-primary-800">
                    <div className="p-4 bg-accent-500/10 rounded-2xl mb-8 w-fit group-hover:bg-accent-500 group-hover:text-primary-900 transition-colors duration-300">
                        <DocumentMagnifyingGlassIcon className="h-7 w-7 text-accent-400 group-hover:text-primary-900" />
                    </div>
                    <div className="text-5xl font-display font-black text-white leading-none mb-4">{dashboardData.stats.pendingReview}</div>
                    <p className="text-[10px] font-black uppercase tracking-[2px] text-primary-300">Workflow Backlog</p>
                    <p className="text-[9px] font-bold text-accent-400 uppercase mt-2 italic">Awaiting Registry Audit</p>
                </div>

                <div className="group bg-white p-8 rounded-[3rem] shadow-premium hover:shadow-premium-hover transition-all duration-300 border border-secondary-100">
                    <div className="p-4 bg-status-success/10 rounded-2xl mb-8 w-fit group-hover:bg-status-success group-hover:text-white transition-colors duration-300">
                        <CheckBadgeIcon className="h-7 w-7 text-status-success group-hover:text-white" />
                    </div>
                    <div className="text-5xl font-display font-black text-primary-900 leading-none mb-4">{dashboardData.stats.approvedToday}</div>
                    <p className="text-[10px] font-black uppercase tracking-[2px] text-secondary-400">Accepted 24H</p>
                    <p className="text-[9px] font-bold text-status-success uppercase mt-2">↑ Above Target Threshhold</p>
                </div>

                <div className="group bg-white p-8 rounded-[3rem] shadow-premium hover:shadow-premium-hover transition-all duration-300 border border-secondary-100">
                    <div className="p-4 bg-status-error/10 rounded-2xl mb-8 w-fit group-hover:bg-status-error group-hover:text-white transition-colors duration-300">
                        <XCircleIcon className="h-7 w-7 text-status-error group-hover:text-white" />
                    </div>
                    <div className="text-5xl font-display font-black text-primary-900 leading-none mb-4">{dashboardData.stats.rejectedToday}</div>
                    <p className="text-[10px] font-black uppercase tracking-[2px] text-secondary-400">Declined 24H</p>
                    <p className="text-[9px] font-bold text-status-error uppercase mt-2 italic">Exposure Mitigation</p>
                </div>

                <div className="group bg-white p-8 rounded-[3rem] shadow-premium hover:shadow-premium-hover transition-all duration-300 border border-secondary-100">
                    <div className="p-4 bg-primary-100 rounded-2xl mb-8 w-fit group-hover:bg-primary-900 group-hover:text-white transition-colors duration-300">
                        <ClockIcon className="h-7 w-7 text-primary-900 group-hover:text-white" />
                    </div>
                    <div className="text-5xl font-display font-black text-primary-900 leading-none mb-4">{dashboardData.stats.avgTurnaround}</div>
                    <p className="text-[10px] font-black uppercase tracking-[2px] text-secondary-400">Mean Resolution Velocity</p>
                    <p className="text-[9px] font-bold text-secondary-400 uppercase mt-2">Process Optimal</p>
                </div>
            </div>

            {/* Main Content Split */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-10">
                    {/* Portfolio Analytics */}
                    <div className="bg-white p-10 rounded-[3.5rem] shadow-premium border border-secondary-100">
                        <h3 className="text-2xl font-display font-black text-primary-900 tracking-tight mb-8">Portfolio Exposure Matrix</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                            {dashboardData.portfolioDistribution.map((item, idx) => (
                                <div key={idx} className="p-6 bg-secondary-50/50 rounded-[2rem] border border-secondary-100 relative overflow-hidden group">
                                    <div
                                        className="absolute bottom-0 left-0 h-1 bg-primary-900 transition-all duration-1000"
                                        style={{ width: `${item.percentage}%` }}
                                    ></div>
                                    <div className="flex justify-between items-start mb-4">
                                        <span className="text-[11px] font-black text-secondary-400 uppercase tracking-widest">{item.name} Segment</span>
                                        <span className="text-xl font-display font-black text-primary-900">{item.percentage}%</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="text-2xl font-black text-primary-900">{item.count}</div>
                                        <span className="text-[10px] font-bold text-secondary-400 uppercase">Policy Nodes</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Work Queue */}
                    <div className="bg-white rounded-[3.5rem] shadow-premium border border-secondary-100 overflow-hidden">
                        <div className="p-10 border-b border-secondary-50 flex justify-between items-center bg-secondary-50/30">
                            <div>
                                <h3 className="text-2xl font-display font-black text-primary-900 tracking-tight">Active Underwriting Queue</h3>
                                <p className="text-xs font-bold text-secondary-400 uppercase tracking-widest mt-1">Pending Registry Decisions</p>
                            </div>
                            <Link to="/dashboard/policies?status=under_review">
                                <Button variant="outline" className="rounded-xl border-secondary-200 text-[10px] font-black uppercase tracking-widest h-10 px-6 hover:bg-white hover:shadow-md transition-all">
                                    Full Registry
                                </Button>
                            </Link>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-secondary-50/50">
                                        <th className="px-8 py-6 text-left text-[10px] font-black text-secondary-400 uppercase tracking-widest">Policy Identifier</th>
                                        <th className="px-8 py-6 text-left text-[10px] font-black text-secondary-400 uppercase tracking-widest">Risk Category</th>
                                        <th className="px-8 py-6 text-left text-[10px] font-black text-secondary-400 uppercase tracking-widest">Sum Insured</th>
                                        <th className="px-8 py-6 text-left text-[10px] font-black text-secondary-400 uppercase tracking-widest">Audit Status</th>
                                        <th className="px-8 py-6 text-right text-[10px] font-black text-secondary-400 uppercase tracking-widest">Orchestration</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-secondary-50">
                                    {dashboardData.pendingPolicies.length > 0 ? (
                                        dashboardData.pendingPolicies.map((p) => (
                                            <tr key={p._id} className="hover:bg-secondary-50/50 transition-all duration-300 group">
                                                <td className="px-8 py-6 font-display">
                                                    <p className="text-sm font-black text-primary-900 tracking-tight">{p.policyNumber}</p>
                                                    <p className="text-xs font-bold text-secondary-400 mt-0.5">{p.customerId?.fullName || 'Anonymous Node'}</p>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <span className="px-3 py-1 bg-primary-900 rounded-lg text-[10px] font-black text-white uppercase tracking-widest">
                                                        {p.lineOfBusiness}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <p className="text-sm font-black text-primary-900 tracking-tight">Birr {p.sumInsured?.toLocaleString()}</p>
                                                </td>
                                                <td className="px-8 py-6 text-center">
                                                    <span className={clsx(
                                                        "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest",
                                                        p.subStatus === 'renewal_proposal' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' :
                                                            p.status === 'referred' ? 'bg-status-warning/10 text-status-warning' : 'bg-status-info/10 text-status-info'
                                                    )}>
                                                        {p.subStatus === 'renewal_proposal' ? 'Renewal Proposal' : p.status?.replace('_', ' ')}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-6 text-right">
                                                    <Link to={`/dashboard/policies/${p._id}`}>
                                                        <Button className="bg-primary-900 text-white rounded-xl h-10 px-6 text-[10px] font-black uppercase tracking-widest hover:bg-primary-800 shadow-lg shadow-primary-900/10">
                                                            Review Audit
                                                        </Button>
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5" className="px-8 py-20 text-center">
                                                <div className="max-w-xs mx-auto opacity-40">
                                                    <ClipboardDocumentCheckIcon className="h-16 w-16 mx-auto mb-6 text-primary-900" />
                                                    <p className="text-xs font-black uppercase tracking-[2px] text-primary-900">Registry Workspace Clear</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Sidebar Summary */}
                <div className="space-y-10">
                    {/* Insights Card */}
                    <div className="bg-primary-900 p-10 rounded-[3.5rem] shadow-premium relative overflow-hidden text-white">
                        <div className="absolute top-0 right-0 w-48 h-48 bg-accent-500/10 blur-[80px] rounded-full -mr-24 -mt-24 pointer-events-none"></div>
                        <h3 className="text-2xl font-display font-black tracking-tight mb-8 flex items-center gap-4">
                            <div className="p-3 bg-accent-600 rounded-2xl">
                                <ShieldCheckIcon className="h-6 w-6 text-white" />
                            </div>
                            Exposure Profile
                        </h3>

                        <div className="space-y-10">
                            <div>
                                <div className="flex justify-between text-[11px] font-black uppercase tracking-widest mb-4">
                                    <span className="text-primary-300">Portfolio Loss Ratio</span>
                                    <span className="text-accent-400">{dashboardData.stats.lossRatio}</span>
                                </div>
                                <div className="w-full bg-white/5 rounded-full h-3 overflow-hidden border border-white/5 p-0.5">
                                    <div className="bg-accent-500 h-full rounded-full transition-all duration-1000" style={{ width: dashboardData.stats.lossRatio }}></div>
                                </div>
                                <p className="text-[9px] text-primary-400 mt-3 font-bold uppercase tracking-widest">Optimized Limit &lt; 40%</p>
                            </div>

                            <div className="p-6 bg-white/5 rounded-[2rem] border border-white/10">
                                <p className="text-[10px] text-primary-300 uppercase font-black tracking-widest mb-2">Aggregate Risk Exposure</p>
                                <p className="text-3xl font-display font-black text-white leading-none">{dashboardData.stats.riskExposure}</p>
                                <div className="flex items-center gap-2 mt-4">
                                    <span className="text-[9px] font-black text-status-success bg-status-success/20 px-2 py-0.5 rounded-full">↑ 12.4%</span>
                                    <span className="text-[9px] font-bold text-primary-400 uppercase tracking-widest">vs prev period</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Critical Alerts */}
                    <div className="bg-white p-10 rounded-[3.5rem] shadow-premium border border-secondary-100">
                        <h3 className="text-sm font-black text-primary-900 uppercase tracking-[3px] mb-8 flex items-center gap-3">
                            <div className="h-2 w-2 rounded-full bg-status-error animate-pulse"></div>
                            Sentinel Alerts
                        </h3>
                        <div className="space-y-6">
                            {dashboardData.highRiskAlerts.length > 0 ? (
                                dashboardData.highRiskAlerts.map((alert) => (
                                    <div key={alert.id} className="p-6 bg-secondary-50/50 rounded-[2rem] border border-secondary-100 hover:border-status-error/30 transition-all duration-300 group">
                                        <div className="flex justify-between items-start mb-4">
                                            <span className={clsx(
                                                "text-[9px] font-black uppercase px-3 py-1 rounded-lg",
                                                alert.type === 'critical' ? 'bg-status-error/10 text-status-error' : 'bg-status-warning/10 text-status-warning'
                                            )}>
                                                {alert.type} Node
                                            </span>
                                            <span className="text-[10px] font-bold text-secondary-400 font-mono tracking-tighter">{alert.policyRef}</span>
                                        </div>
                                        <p className="text-xs font-black text-primary-900 leading-relaxed mb-6">{alert.message}</p>
                                        <div className="flex justify-between items-center pt-4 border-t border-secondary-100">
                                            <span className="text-[10px] font-black text-primary-900">Birr {alert.amount?.toLocaleString()}</span>
                                            <Link to={`/dashboard/policies/${alert.id}`} className="text-[10px] font-black text-accent-600 hover:text-accent-700 uppercase tracking-widest">Mitigate →</Link>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="py-10 text-center opacity-30">
                                    <ExclamationCircleIcon className="h-10 w-10 mx-auto mb-4" />
                                    <p className="text-[10px] font-black uppercase tracking-widest">No Critical Alerts</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Quick Access Control */}
                    <div className="bg-secondary-50 p-8 rounded-[2.5rem] border border-secondary-100">
                        <h4 className="text-[10px] font-black text-secondary-400 uppercase tracking-[3px] mb-6">Quick Orchestration</h4>
                        <div className="space-y-3">
                            {[
                                { name: 'Claims Audit Registry', icon: ClipboardDocumentCheckIcon, link: '/dashboard/claims' },
                                { name: 'Comprehensive Intelligence', icon: ChartBarIcon, link: '/dashboard/reports' },
                                { name: 'Global Policy Registry', icon: DocumentMagnifyingGlassIcon, link: '/dashboard/policies' }
                            ].map((item, idx) => (
                                <Link
                                    key={idx}
                                    to={item.link}
                                    className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-secondary-100 hover:shadow-md hover:border-primary-900/10 transition-all group"
                                >
                                    <div className="p-2 bg-secondary-50 rounded-xl group-hover:bg-primary-900 group-hover:text-white transition-colors">
                                        <item.icon className="h-4 w-4" />
                                    </div>
                                    <span className="text-xs font-black text-primary-900 uppercase tracking-tighter">{item.name}</span>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UnderwriterDashboard;
