import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../../services/api";
import {
    ClipboardDocumentCheckIcon,
    ClockIcon,
    CheckCircleIcon,
    FunnelIcon,
    ExclamationTriangleIcon,
    DocumentMagnifyingGlassIcon,
    ArrowPathIcon,
    MagnifyingGlassIcon
} from "@heroicons/react/24/outline";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import { toast } from "react-toastify";
import moment from "moment";
import { useAuth } from "../../context/AuthContext";

const ClaimOfficerWorkQueue = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [queueData, setQueueData] = useState({
        priorityQueue: [],
        flaggedClaims: [],
        stats: { pending: 0, fraudSuspected: 0, escalated: 0 }
    });
    const [searchQuery, setSearchQuery] = useState("");
    const [filterPriority, setFilterPriority] = useState("all");

    const fetchQueueData = async () => {
        try {
            setLoading(true);
            const [queueRes, flaggedRes, statsRes] = await Promise.all([
                api.get("/claims/dashboard/priority-queue"),
                api.get("/claims/dashboard/flagged"),
                api.get("/claims/dashboard/stats")
            ]);

            setQueueData({
                priorityQueue: queueRes.data.queue || [],
                flaggedClaims: flaggedRes.data.claims || [],
                stats: statsRes.data.stats || { pending: 0, fraudSuspected: 0, escalated: 0 }
            });
        } catch (error) {
            console.error("Failed to fetch queue data", error);
            toast.error("Unable to load work queue");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQueueData();
    }, []);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-ET', {
            style: 'currency',
            currency: 'ETB',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return 'bg-red-100 text-red-800';
            case 'medium': return 'bg-yellow-100 text-yellow-800';
            case 'low': return 'bg-green-100 text-green-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const filteredQueue = queueData.priorityQueue.filter(claim => {
        const matchesSearch = claim.claimNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
            claim.type.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesPriority = filterPriority === "all" || claim.priority === filterPriority;
        return matchesSearch && matchesPriority;
    });

    if (loading) return <LoadingSpinner message="Loading your work queue..." />;

    return (
        <div className="space-y-8 animate-fade-in font-sans pb-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 font-heading">
                        Claims Adjudication Queue
                    </h1>
                    <p className="text-slate-500 mt-1">Reviewing priority claims and flagged items for decisioning.</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={fetchQueueData}>
                        <ArrowPathIcon className="h-4 w-4 mr-2" />
                        Refresh Queue
                    </Button>
                    <Link to="/dashboard/claims">
                        <Button className="bg-slate-900 text-white hover:bg-slate-800 font-bold">
                            Full Registry
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Quick Stats Banner */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-yellow-50 border border-yellow-100 p-4 rounded-2xl flex items-center gap-4">
                    <div className="p-3 bg-yellow-100 rounded-xl text-yellow-600">
                        <ClockIcon className="h-6 w-6" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-yellow-700 uppercase tracking-widest">Total Pending</p>
                        <p className="text-xl font-bold text-yellow-900">{queueData.stats.pending}</p>
                    </div>
                </div>
                <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center gap-4">
                    <div className="p-3 bg-red-100 rounded-xl text-red-600">
                        <ExclamationTriangleIcon className="h-6 w-6" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-red-700 uppercase tracking-widest">Fraud Suspected</p>
                        <p className="text-xl font-bold text-red-900">{queueData.stats.fraudSuspected}</p>
                    </div>
                </div>
                <div className="bg-orange-50 border border-orange-100 p-4 rounded-2xl flex items-center gap-4">
                    <div className="p-3 bg-orange-100 rounded-xl text-orange-600">
                        <DocumentMagnifyingGlassIcon className="h-6 w-6" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-orange-700 uppercase tracking-widest">Escalated</p>
                        <p className="text-xl font-bold text-orange-900">{queueData.stats.escalated}</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Queue Section */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="p-6">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                            <h3 className="text-lg font-bold text-slate-900">Priority Review Queue</h3>
                            <div className="flex gap-2 w-full md:w-auto">
                                <div className="relative flex-1 md:w-64">
                                    <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                    <input
                                        type="text"
                                        placeholder="Search queue..."
                                        className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                                <select
                                    className="px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none"
                                    value={filterPriority}
                                    onChange={(e) => setFilterPriority(e.target.value)}
                                >
                                    <option value="all">All Priority</option>
                                    <option value="high">High</option>
                                    <option value="medium">Medium</option>
                                    <option value="low">Low</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-4">
                            {filteredQueue.length > 0 ? filteredQueue.map(claim => (
                                <div
                                    key={claim.id}
                                    className="group p-4 border border-slate-100 rounded-xl hover:border-primary-500 hover:shadow-md transition-all cursor-pointer"
                                    onClick={() => navigate(`/dashboard/claims/${claim.id}`)}
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <div className="flex items-center gap-3">
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-tighter ${getPriorityColor(claim.priority)}`}>
                                                {claim.priority}
                                            </span>
                                            <span className="font-mono text-sm font-bold text-slate-600">{claim.claimNumber}</span>
                                        </div>
                                        <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                                            <ClockIcon className="h-3 w-3" />
                                            Added {claim.age}h ago
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-end">
                                        <div>
                                            <h4 className="font-bold text-slate-900 capitalize">{claim.type}</h4>
                                            <p className="text-xs text-slate-500 mt-1">Est. Liability: <span className="font-bold text-slate-700">{formatCurrency(claim.amount)}</span></p>
                                        </div>
                                        <Button size="sm" className="opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all">
                                            Review Item
                                        </Button>
                                    </div>
                                </div>
                            )) : (
                                <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                                    <CheckCircleIcon className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                                    <p className="text-slate-500 font-medium">No claims match your current filters.</p>
                                </div>
                            )}
                        </div>
                    </Card>
                </div>

                {/* Flagged and Assistance Sidebar */}
                <div className="space-y-6">
                    <Card className="p-6 border-l-4 border-red-500 bg-red-50/30">
                        <h3 className="text-sm font-black text-red-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <ExclamationTriangleIcon className="h-4 w-4" />
                            Suspicious Activity
                        </h3>
                        <div className="space-y-4">
                            {queueData.flaggedClaims.length > 0 ? queueData.flaggedClaims.map(claim => (
                                <div
                                    key={claim.id}
                                    className="p-3 bg-white border border-red-100 rounded-xl shadow-sm hover:shadow-md transition-all cursor-pointer"
                                    onClick={() => navigate(`/dashboard/claims/${claim.id}`)}
                                >
                                    <div className="flex justify-between mb-1">
                                        <span className="text-[10px] font-bold text-slate-400">{claim.claimNumber}</span>
                                        <span className="text-[10px] font-black text-red-600 uppercase italic">{claim.risk} Risk</span>
                                    </div>
                                    <p className="text-xs font-bold text-slate-800 leading-tight">{claim.reason}</p>
                                </div>
                            )) : (
                                <p className="text-xs text-slate-500 italic">No items flagged for investigation.</p>
                            )}
                        </div>
                    </Card>

                    <Card className="p-6">
                        <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Handling Priority</h4>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
                                <div className="h-2 w-2 rounded-full bg-red-500"></div>
                                <span className="text-xs text-slate-600 font-medium">Claims over ETB 500,000</span>
                            </div>
                            <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
                                <div className="h-2 w-2 rounded-full bg-orange-500"></div>
                                <span className="text-xs text-slate-600 font-medium">Multiple Claims in 30 days</span>
                            </div>
                            <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
                                <div className="h-2 w-2 rounded-full bg-yellow-500"></div>
                                <span className="text-xs text-slate-600 font-medium">Incomplete Third Party Info</span>
                            </div>
                        </div>
                    </Card>

                    <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-transparent"></div>
                        <h4 className="font-bold mb-2 relative z-10">Need Assistance?</h4>
                        <p className="text-xs text-slate-400 mb-4 relative z-10 leading-relaxed">Escalate complex claims to the Underwriting or Legal departments for specialized review.</p>
                        <Button variant="outline" className="w-full border-slate-700 text-white hover:bg-slate-800 text-xs relative z-10">
                            Create Referral
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ClaimOfficerWorkQueue;
