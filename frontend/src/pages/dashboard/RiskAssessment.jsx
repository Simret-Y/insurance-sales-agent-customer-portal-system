import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import {
    DocumentMagnifyingGlassIcon,
    ExclamationCircleIcon,
    ShieldCheckIcon
} from "@heroicons/react/24/outline";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import moment from "moment";

const RiskAssessment = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState({
        pendingPolicies: [],
        highRiskAlerts: []
    });

    useEffect(() => {
        fetchRiskData();
    }, []);

    const fetchRiskData = async () => {
        try {
            setLoading(true);
            const [policiesRes, analyticsRes] = await Promise.all([
                api.get("/policies/search?status=under_review,referred,quoted,pending_payment&limit=20"),
                api.get("/policies/analytics")
            ]);

            setData({
                pendingPolicies: policiesRes.data.policies || [],
                highRiskAlerts: analyticsRes.data.analytics?.highRiskAlerts || []
            });
        } catch (error) {
            console.error("Risk assessment load error", error);
            toast.error("Failed to load risk assessment data");
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <LoadingSpinner message="Scanning Portfolio Risks..." />;

    return (
        <div className="space-y-8 animate-fade-in font-sans pb-10 text-slate-800">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 font-heading">
                    Risk Assessment & Portfolio Quality
                </h1>
                <p className="text-slate-500 mt-1">Identify and evaluate high-risk insurance proposals and referred policies.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Main Queue */}
                <div className="lg:col-span-3 space-y-6">
                    <Card className="p-0 overflow-hidden shadow-xl border-slate-200">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <h3 className="text-lg font-bold text-slate-900">Priority Assessment Queue</h3>
                            <span className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-xs font-bold">
                                {data.pendingPolicies.length} Action Items
                            </span>
                        </div>

                        {data.pendingPolicies.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                                        <tr>
                                            <th className="px-6 py-4">Policy / Client</th>
                                            <th className="px-6 py-4">Type</th>
                                            <th className="px-6 py-4">Risk Level</th>
                                            <th className="px-6 py-4 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 bg-white">
                                        {data.pendingPolicies.map(p => (
                                            <tr key={p._id} className="hover:bg-slate-50/80 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="font-bold text-slate-900">{p.policyNumber}</div>
                                                    <div className="text-xs text-slate-500">{p.customerId?.fullName || 'Individual'}</div>
                                                </td>
                                                <td className="px-6 py-4 capitalize text-sm">{p.policyType || p.lineOfBusiness}</td>
                                                <td className="px-6 py-4">
                                                    {(() => {
                                                        const si = p.sumInsured || 0;
                                                        if (si > 10000000) return <span className="px-2 py-1 rounded-full text-[10px] font-black uppercase bg-red-100 text-red-700">Extreme</span>;
                                                        if (si > 5000000) return <span className="px-2 py-1 rounded-full text-[10px] font-black uppercase bg-orange-100 text-orange-700">High</span>;
                                                        if (si > 1000000) return <span className="px-2 py-1 rounded-full text-[10px] font-black uppercase bg-yellow-100 text-yellow-700">Medium</span>;
                                                        return <span className="px-2 py-1 rounded-full text-[10px] font-black uppercase bg-green-100 text-green-700">Low</span>;
                                                    })()}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <Link to={`/dashboard/policies/${p._id}`}>
                                                        <Button size="sm">Assess Risk</Button>
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="py-20 text-center">
                                <div className="h-16 w-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <ShieldCheckIcon className="h-8 w-8" />
                                </div>
                                <h3 className="font-bold text-slate-900">System Clear</h3>
                                <p className="text-slate-500 max-w-xs mx-auto text-sm mt-1">All high-priority proposals have been assessed. New items will appear here.</p>
                            </div>
                        )}
                    </Card>
                </div>

                {/* Risk Alerts Sidebar */}
                <div className="space-y-6">
                    <Card className="p-0 overflow-hidden bg-slate-900 text-white shadow-2xl border-none">
                        <div className="p-5 border-b border-white/10 flex items-center gap-2">
                            <ExclamationCircleIcon className="h-5 w-5 text-red-400" />
                            <h3 className="text-sm font-bold uppercase tracking-wider">Critical Alerts</h3>
                        </div>
                        <div className="p-4 space-y-4">
                            {data.highRiskAlerts.length > 0 ? data.highRiskAlerts.map(alert => (
                                <Link
                                    to={alert.id ? `/dashboard/policies/${alert.id}` : '#'}
                                    key={alert.id || alert.policyRef}
                                    className="block group"
                                >
                                    <div className={`p-4 rounded-xl border-l-4 transition-all hover:bg-white/5 ${alert.type === 'critical' ? 'border-red-500 bg-red-500/10' : 'border-primary-500 bg-primary-500/10'}`}>
                                        <div className="flex justify-between items-start mb-1">
                                            <p className="text-xs font-bold opacity-70">{alert.policyRef}</p>
                                            {alert.amount && <span className="text-[10px] font-black text-primary-400">ETB {(alert.amount / 1000000).toFixed(1)}M</span>}
                                        </div>
                                        <p className="text-sm font-medium leading-tight group-hover:text-primary-300">{alert.message}</p>
                                    </div>
                                </Link>
                            )) : (
                                <div className="py-6 text-center">
                                    <p className="text-xs text-slate-400 italic">No anomalies detected in the current portfolio.</p>
                                </div>
                            )}
                        </div>
                    </Card>

                    <Card className="p-6 border-slate-200">
                        <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-4">Risk Factors</h4>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="h-2 w-2 rounded-full bg-red-500"></div>
                                <span className="text-xs text-slate-600 font-medium">Sum Insured \u003e 10M</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="h-2 w-2 rounded-full bg-orange-500"></div>
                                <span className="text-xs text-slate-600 font-medium">Marine Cargo in War Zone</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="h-2 w-2 rounded-full bg-yellow-500"></div>
                                <span className="text-xs text-slate-600 font-medium">Industrial Fire Risks</span>
                            </div>
                        </div>
                        <Button variant="outline" className="w-full mt-6 text-xs" size="sm">
                            Update Criteria
                        </Button>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default RiskAssessment;
