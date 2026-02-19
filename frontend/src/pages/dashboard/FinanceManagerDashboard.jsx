import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { Link } from "react-router-dom";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import { toast } from "react-toastify";
import moment from "moment";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import {
    BanknotesIcon,
    ArrowPathIcon,
    DocumentCheckIcon,
    CurrencyDollarIcon,
    UserGroupIcon,
    TableCellsIcon,
    ClockIcon,
    CheckCircleIcon,
    ExclamationCircleIcon,
    EyeIcon,
    ClipboardDocumentIcon,
    ArrowTrendingUpIcon,
    ShieldCheckIcon,
    LockClosedIcon,
    DocumentMagnifyingGlassIcon
} from "@heroicons/react/24/outline";

const FinanceManagerDashboard = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('policies');
    const [pendingPayouts, setPendingPayouts] = useState({
        claims: [],
        commissions: [],
        referrals: [],
        policies: []
    });
    const [loading, setLoading] = useState(true);
    const [overallStats, setOverallStats] = useState(null);
    const [viewBankDetails, setViewBankDetails] = useState(null);

    useEffect(() => {
        fetchPayoutData();
    }, []);

    const fetchPayoutData = async () => {
        try {
            setLoading(true);
            const [claimsRes, commRes, refRes, polRes, statsRes] = await Promise.all([
                api.get('/claims', { params: { status: 'approved' } }),
                api.get('/agents/commissions/all'),
                api.get('/loyalty/all-payouts'),
                api.get('/policies', { params: { subStatus: 'payment_verification' } }),
                api.get('/payments/reconciliation/stats')
            ]);

            setPendingPayouts({
                claims: claimsRes.data.claims || [],
                commissions: (commRes.data.commissions || []).filter(c => ['approved', 'requested_payout'].includes(c.status) && c.status !== 'paid'),
                referrals: refRes.data.payouts || [],
                policies: polRes.data.policies || []
            });
            setOverallStats(statsRes.data);
        } catch (error) {
            console.error("Failed to fetch payout data", error);
            toast.error("Error loading pending payments");
        } finally {
            setLoading(false);
        }
    };

    const handleProcessPayment = async (type, id, amount) => {
        const reference = `PAY-${type.toUpperCase().slice(0, 3)}-${moment().format('YYYYMMDD')}-${Math.random().toString(36).slice(-4).toUpperCase()}`;
        try {
            let endpoint = '';
            let method = 'post';
            let body = { payoutReference: reference, amount };

            if (type === 'claim') endpoint = `/claims/${id}/pay`;
            else if (type === 'commission') endpoint = `/agents/commissions/${id}/pay`;
            else if (type === 'referral') endpoint = `/loyalty/payout/${id}`;
            else if (type === 'policy') {
                endpoint = `/policies/${id}/activate`;
                method = 'patch';
                body = { notes: "Payment verified by finance manager from dashboard" };
            }

            if (method === 'post') await api.post(endpoint, body);
            else await api.patch(endpoint, body);

            toast.success(`${type} processing completed!`);
            await fetchPayoutData();
        } catch (err) {
            toast.error(`Processing failed: ${err.response?.data?.message || err.message}`);
        }
    };

    const IdentityNode = ({ user, type }) => {
        if (!user) return <span className="text-secondary-400 font-bold">N/A</span>;
        const initials = user.fullName?.split(' ').map(n => n[0]).join('') || '?';

        return (
            <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-2xl bg-secondary-100 text-primary-900 flex items-center justify-center font-black text-xs shadow-sm uppercase">
                    {initials}
                </div>
                <div>
                    <p className="font-bold text-primary-900 leading-tight">{user.fullName}</p>
                    <p className="text-[10px] text-secondary-400 font-black uppercase tracking-widest mt-0.5">{type || 'Registry Member'}</p>
                </div>
            </div>
        );
    };

    const renderTabContent = () => {
        const tableThClass = "py-6 px-10 text-[10px] font-black uppercase tracking-[3px] text-secondary-500 whitespace-nowrap";
        const tableTdClass = "py-6 px-10 text-sm font-medium text-primary-900";

        switch (activeTab) {
            case 'claims':
                return (
                    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                        <div className="bg-white rounded-[3rem] shadow-premium border border-secondary-100 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-secondary-50/50 border-b border-secondary-100">
                                            <th className={tableThClass}>Instrument ID</th>
                                            <th className={tableThClass}>Beneficiary Identity</th>
                                            <th className={tableThClass}>Verification Node</th>
                                            <th className={tableThClass}>Settlement Yield</th>
                                            <th className={tableThClass} style={{ textAlign: 'right' }}>Authorization</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-secondary-50 font-display">
                                        {(pendingPayouts.claims || []).filter(c => c.paymentStatus !== 'payment_made').length > 0 ? (pendingPayouts.claims || []).filter(c => c.paymentStatus !== 'payment_made').map(claim => (
                                            <tr key={claim._id} className="hover:bg-secondary-50/30 transition-all duration-300">
                                                <td className={tableTdClass}>
                                                    <span className="font-black text-xs text-primary-900 bg-secondary-100 px-3 py-1 rounded-lg uppercase tracking-wider">{claim.claimNumber}</span>
                                                </td>
                                                <td className={tableTdClass}>
                                                    <IdentityNode user={claim.customerId} type="Claimant" />
                                                </td>
                                                <td className={tableTdClass}>
                                                    <span className="inline-flex items-center px-2.5 py-1 rounded-xl bg-primary-900/5 text-primary-900 text-[10px] font-black uppercase tracking-widest border border-primary-900/10">
                                                        {claim.assignedOfficerId?.fullName || "SYSTEM"}
                                                    </span>
                                                </td>
                                                <td className={clsx(tableTdClass, "font-black text-xl text-status-success tracking-tight")}>
                                                    Birr {claim.approvedAmount?.toLocaleString()}
                                                </td>
                                                <td className="py-6 px-10 text-right">
                                                    <div className="flex justify-end gap-3">
                                                        <Button
                                                            variant="outline"
                                                            className="rounded-[1.25rem] px-5 h-12 border-secondary-200 hover:bg-secondary-100"
                                                            onClick={() => setViewBankDetails({ user: claim.customerId, type: 'Claimant' })}
                                                        >
                                                            <DocumentMagnifyingGlassIcon className="h-5 w-5" />
                                                        </Button>
                                                        <Button
                                                            className="bg-primary-900 text-white rounded-[1.25rem] px-8 h-12 font-black uppercase tracking-widest text-[10px] shadow-lg shadow-primary-900/10"
                                                            onClick={() => handleProcessPayment('claim', claim._id, claim.approvedAmount)}
                                                        >
                                                            Disburse Funds
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr><td colSpan="5" className="py-24 text-center">
                                                <div className="flex flex-col items-center opacity-30">
                                                    <ShieldCheckIcon className="h-12 w-12 text-secondary-300 mb-4" />
                                                    <p className="font-black uppercase tracking-[4px] text-xs">No Pending Settlement Nodes</p>
                                                </div>
                                            </td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </motion.div>
                );

            case 'commissions':
                return (
                    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                        <div className="bg-white rounded-[3rem] shadow-premium border border-secondary-100 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-secondary-50/50 border-b border-secondary-100">
                                            <th className={tableThClass}>Agent Identity</th>
                                            <th className={tableThClass}>Banking Registry</th>
                                            <th className={tableThClass}>Earned Yield</th>
                                            <th className={tableThClass} style={{ textAlign: 'right' }}>Authorization</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-secondary-50 font-display">
                                        {(pendingPayouts.commissions || []).length > 0 ? (pendingPayouts.commissions || []).map(comm => (
                                            <tr key={comm._id} className="hover:bg-secondary-50/30 transition-all duration-300">
                                                <td className={tableTdClass}>
                                                    <IdentityNode user={comm.agentId?.userId || comm.agentId} type="Field Architect" />
                                                </td>
                                                <td className={tableTdClass}>
                                                    <div className="flex flex-col">
                                                        <span className="font-black text-primary-900 uppercase tracking-tight">{comm.agentId?.userId?.bankAccount?.bankName}</span>
                                                        <span className="font-mono text-[11px] text-secondary-500 mt-1">{comm.agentId?.userId?.bankAccount?.accountNumber}</span>
                                                    </div>
                                                </td>
                                                <td className={clsx(tableTdClass, "font-black text-xl text-primary-900 tracking-tight")}>
                                                    Birr {comm.amount?.toLocaleString()}
                                                </td>
                                                <td className="py-6 px-10 text-right">
                                                    <div className="flex justify-end gap-3">
                                                        <Button
                                                            variant="outline"
                                                            className="rounded-[1.25rem] px-5 h-12 border-secondary-200 hover:bg-secondary-100"
                                                            onClick={() => setViewBankDetails({ user: comm.agentId?.userId, type: 'Agent' })}
                                                        >
                                                            <EyeIcon className="h-5 w-5" />
                                                        </Button>
                                                        <Button
                                                            className="bg-accent-600 text-white rounded-[1.25rem] px-8 h-12 font-black uppercase tracking-widest text-[10px] shadow-lg shadow-accent-600/10"
                                                            onClick={() => handleProcessPayment('commission', comm._id, comm.amount)}
                                                        >
                                                            Process Payout
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr><td colSpan="4" className="py-24 text-center">
                                                <div className="flex flex-col items-center opacity-30">
                                                    <LockClosedIcon className="h-12 w-12 text-secondary-300 mb-4" />
                                                    <p className="font-black uppercase tracking-[4px] text-xs">Commission Backlog Cleared</p>
                                                </div>
                                            </td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </motion.div>
                );

            case 'referrals':
                return (
                    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                        <div className="bg-white rounded-[3rem] shadow-premium border border-secondary-100 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-secondary-50/50 border-b border-secondary-100">
                                            <th className={tableThClass}>Ambassador Identity</th>
                                            <th className={tableThClass}>Target Hub</th>
                                            <th className={tableThClass}>Reward Asset</th>
                                            <th className={tableThClass} style={{ textAlign: 'right' }}>Authorization</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-secondary-50 font-display">
                                        {(pendingPayouts.referrals || []).length > 0 ? (pendingPayouts.referrals || []).map(payout => (
                                            <tr key={payout._id} className="hover:bg-secondary-50/30 transition-all duration-300">
                                                <td className={tableTdClass}>
                                                    <IdentityNode user={payout.userId} type="Referral Partner" />
                                                </td>
                                                <td className={tableTdClass}>
                                                    <div className="flex flex-col">
                                                        <span className="font-black text-primary-900 uppercase tracking-tight">{payout.userId?.bankAccount?.bankName}</span>
                                                        <span className="font-mono text-[11px] text-secondary-500 mt-1">{payout.userId?.bankAccount?.accountNumber}</span>
                                                    </div>
                                                </td>
                                                <td className={clsx(tableTdClass, "font-black text-xl text-primary-900 tracking-tight")}>Birr 100.00</td>
                                                <td className="py-6 px-10 text-right">
                                                    <Button
                                                        className="bg-primary-900 text-white rounded-[1.25rem] px-10 h-12 font-black uppercase tracking-widest text-[10px] shadow-lg shadow-primary-900/10"
                                                        onClick={() => handleProcessPayment('referral', payout._id, 100)}
                                                    >
                                                        Dispatch Reward
                                                    </Button>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr><td colSpan="4" className="py-24 text-center">
                                                <div className="flex flex-col items-center opacity-30">
                                                    <ArrowTrendingUpIcon className="h-12 w-12 text-secondary-300 mb-4" />
                                                    <p className="font-black uppercase tracking-[4px] text-xs">Dynamic Growth Nodes Current</p>
                                                </div>
                                            </td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </motion.div>
                );

            case 'policies':
                return (
                    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                        <div className="bg-white rounded-[3rem] shadow-premium border border-secondary-100 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-secondary-50/50 border-b border-secondary-100">
                                            <th className={tableThClass}>Instrument ID</th>
                                            <th className={tableThClass}>Holder Identity</th>
                                            <th className={tableThClass}>Premium Load</th>
                                            <th className={tableThClass}>Verification Art.</th>
                                            <th className={tableThClass} style={{ textAlign: 'right' }}>Authorization</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-secondary-50 font-display">
                                        {(pendingPayouts.policies || []).length > 0 ? (pendingPayouts.policies || []).map(policy => (
                                            <tr key={policy._id} className="hover:bg-secondary-50/30 transition-all duration-300">
                                                <td className={tableTdClass}>
                                                    <div className="flex flex-col">
                                                        <span className="font-black text-xs text-primary-900 bg-secondary-100 px-3 py-1 rounded-lg uppercase tracking-wider">{policy.policyNumber}</span>
                                                        <span className="text-[10px] text-secondary-400 font-black uppercase mt-2 tracking-[2px]">{policy.productName}</span>
                                                    </div>
                                                </td>
                                                <td className={tableTdClass}>
                                                    <IdentityNode user={policy.customerId} type="Direct Client" />
                                                </td>
                                                <td className={clsx(tableTdClass, "font-black text-xl text-primary-900 tracking-tight")}>
                                                    Birr {policy.premiumBreakdown?.totalPayable?.toLocaleString()}
                                                </td>
                                                <td className={tableTdClass}>
                                                    {policy.paymentReceipt?.url ? (
                                                        <a
                                                            href={`${api.defaults.baseURL.replace('/api', '')}${policy.paymentReceipt.url}`}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="inline-flex items-center gap-3 text-[10px] font-black text-primary-900 hover:text-white hover:bg-primary-900 border border-secondary-200 bg-white px-4 py-2 rounded-xl transition-all shadow-sm uppercase tracking-widest"
                                                        >
                                                            <TableCellsIcon className="h-4 w-4" />
                                                            Audit Artifact
                                                        </a>
                                                    ) : (
                                                        <span className="text-[10px] font-black text-secondary-300 uppercase italic">Awaiting Proof</span>
                                                    )}
                                                </td>
                                                <td className="py-6 px-10 text-right">
                                                    <div className="flex justify-end gap-3">
                                                        <Button
                                                            variant="outline"
                                                            className="rounded-[1.25rem] px-5 h-12 border-secondary-200 hover:bg-secondary-100"
                                                            onClick={() => setViewBankDetails({ user: policy.customerId, type: 'Customer' })}
                                                        >
                                                            <EyeIcon className="h-5 w-5" />
                                                        </Button>
                                                        <Button
                                                            className="bg-accent-600 text-white rounded-[1.25rem] px-8 h-12 font-black uppercase tracking-widest text-[10px] shadow-lg shadow-accent-600/10"
                                                            onClick={() => handleProcessPayment('policy', policy._id)}
                                                        >
                                                            Activate Node
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr><td colSpan="5" className="py-24 text-center">
                                                <div className="flex flex-col items-center opacity-30">
                                                    <CheckCircleIcon className="h-12 w-12 text-secondary-300 mb-4" />
                                                    <p className="font-black uppercase tracking-[4px] text-xs">Registry Activations Synchronized</p>
                                                </div>
                                            </td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </motion.div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="space-y-12 font-sans pb-24 animate-fade-in text-secondary-900">
            {/* Enterprise Header */}
            <div className="relative overflow-hidden bg-primary-900 text-white p-12 md:p-16 rounded-[3.5rem] shadow-premium">
                <div className="absolute top-0 right-0 w-2/3 h-full bg-accent-500/10 blur-[130px] rounded-full -mr-32 -mt-32 pointer-events-none animate-pulse"></div>
                <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-white/5 blur-[90px] rounded-full -ml-16 -mb-16 pointer-events-none"></div>

                <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-10">
                    <div className="max-w-3xl">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="p-3 bg-accent-600 rounded-2xl shadow-xl shadow-accent-600/20">
                                <BanknotesIcon className="h-8 w-8 text-white" />
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-[4px] text-accent-400">Financial Control Center</span>
                        </div>
                        <h1 className="text-4xl md:text-6xl font-display font-black tracking-tight leading-none mb-6">
                            Treasury <span className="text-accent-400">Orchestrator</span>
                        </h1>
                        <p className="text-primary-100/70 text-lg font-medium max-w-xl leading-relaxed">
                            Inter-departmental liquidity oversight, settlement reconciliation, and institutional payout management.
                        </p>
                    </div>

                    <div className="flex gap-4 w-full lg:w-auto">
                        <Button
                            onClick={fetchPayoutData}
                            className="bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-md rounded-[1.5rem] h-16 px-10 font-black uppercase tracking-[3px] text-xs transition-all active:scale-95 group"
                        >
                            <ArrowPathIcon className={clsx("h-6 w-6 mr-4 transition-transform duration-500", loading && "animate-spin")} />
                            Sync Ecosystem Stats
                        </Button>
                    </div>
                </div>
            </div>

            {/* Performance Synergy Stats */}
            {overallStats && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    {[
                        {
                            label: "24H Collection Yield",
                            val: overallStats.totalCollections,
                            icon: CurrencyDollarIcon,
                            color: "bg-status-success",
                            sub: "Real-time Verified",
                            text: "text-status-success"
                        },
                        {
                            label: "Unreconciled Variance",
                            val: overallStats.unreconciledAmount,
                            icon: ExclamationCircleIcon,
                            color: "bg-status-error",
                            sub: "Requires Audit",
                            text: "text-status-error"
                        },
                        {
                            label: "Settlement Backlog",
                            val: overallStats.pendingPayouts,
                            icon: BanknotesIcon,
                            color: "bg-primary-900",
                            sub: "Total Outstanding",
                            text: "text-primary-900"
                        }
                    ].map((stat, idx) => (
                        <motion.div
                            whileHover={{ y: -10 }}
                            key={idx}
                            className="group bg-white p-10 rounded-[3.5rem] shadow-premium border border-secondary-100 relative overflow-hidden"
                        >
                            <div className={`absolute top-0 right-0 w-24 h-24 ${stat.color}/5 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity`}></div>
                            <div className="flex items-center justify-between mb-10">
                                <div className={`p-5 ${stat.color}/10 rounded-3xl group-hover:${stat.color} group-hover:text-white transition-all duration-300 shadow-sm`}>
                                    <stat.icon className={`h-8 w-8 ${stat.text} group-hover:text-white`} />
                                </div>
                            </div>
                            <div className="text-4xl font-display font-black text-primary-900 leading-none mb-4 tracking-tighter">Birr {stat.val?.toLocaleString() || '0.00'}</div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-[3px] text-secondary-400 leading-none">{stat.label}</p>
                                <p className={`text-[9px] font-bold ${stat.text} uppercase mt-3 tracking-widest`}>{stat.sub}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Navigation Orchestrator */}
            <div className="flex items-center gap-3 p-3 bg-secondary-100 rounded-[3rem] w-fit border border-secondary-200 shadow-inner overflow-x-auto no-scrollbar max-w-full">
                {[
                    { id: 'policies', name: 'Registry Activations', icon: CheckCircleIcon },
                    { id: 'claims', name: 'Claims Settlement', icon: DocumentCheckIcon },
                    { id: 'commissions', name: 'Field Yields', icon: CurrencyDollarIcon },
                    { id: 'referrals', name: 'Incentive Rewards', icon: UserGroupIcon }
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={clsx(
                            "flex items-center gap-4 px-10 py-5 rounded-[2rem] text-[11px] font-black uppercase tracking-[3px] transition-all duration-500 relative group truncate",
                            activeTab === tab.id
                                ? "bg-white text-primary-900 shadow-premium border border-secondary-200"
                                : "text-secondary-400 hover:text-primary-900 hover:bg-white/50"
                        )}
                    >
                        <tab.icon className={clsx("h-6 w-6 transition-colors", activeTab === tab.id ? "text-accent-600" : "text-secondary-300 group-hover:text-primary-900")} />
                        {tab.name}
                    </button>
                ))}
            </div>

            <AnimatePresence mode="wait">
                {loading ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="py-48 flex justify-center"
                    >
                        <LoadingSpinner message="Retrieving Institutional Registry Data..." />
                    </motion.div>
                ) : (
                    <div className="animate-fade-in">
                        {renderTabContent()}
                    </div>
                )}
            </AnimatePresence>

            {/* High-Integrity Modal: Bank Details */}
            <AnimatePresence>
                {viewBankDetails && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-primary-900/60 backdrop-blur-xl">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 40 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 40 }}
                            className="bg-white rounded-[4rem] shadow-2xl w-full max-w-xl overflow-hidden border border-secondary-100"
                        >
                            <div className="p-12 pb-6 border-b-0 flex justify-between items-start bg-secondary-50/50">
                                <div className="space-y-3">
                                    <div className="bg-primary-900/5 text-primary-900 px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[3px] w-fit border border-primary-900/10">Verification Node Audit</div>
                                    <h3 className="text-3xl font-display font-black text-primary-900 tracking-tight leading-none">Institutional Profile</h3>
                                </div>
                                <button onClick={() => setViewBankDetails(null)} className="p-4 bg-white hover:bg-secondary-100 rounded-3xl transition-all shadow-sm border border-secondary-100 active:scale-90 group">
                                    <ArrowPathIcon className="h-6 w-6 text-primary-900 rotate-45 group-hover:rotate-135 transition-transform duration-500" />
                                </button>
                            </div>

                            <div className="p-12 space-y-12">
                                <div className="flex items-center gap-8">
                                    <div className="h-24 w-24 bg-primary-900 rounded-[2.5rem] flex items-center justify-center shadow-2xl shadow-primary-900/20 relative group overflow-hidden">
                                        <div className="absolute inset-0 bg-accent-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                        <BanknotesIcon className="h-12 w-12 text-accent-400 relative z-10" />
                                    </div>
                                    <div className="space-y-2">
                                        <h4 className="text-3xl font-display font-black text-primary-900 tracking-tight leading-none">{viewBankDetails.user?.fullName || 'Registry Identity'}</h4>
                                        <div className="flex items-center gap-2">
                                            <ShieldCheckIcon className="h-4 w-4 text-status-success" />
                                            <p className="text-xs font-black text-accent-600 uppercase tracking-[4px]">{viewBankDetails.type} Repository</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div className="p-8 bg-secondary-50/50 rounded-[2rem] border border-secondary-100 hover:border-accent-600/20 transition-all group">
                                        <label className="text-[10px] font-black uppercase text-secondary-400 tracking-[4px] block mb-3 group-hover:text-accent-600 transition-colors">Credential Institution</label>
                                        <p className="text-2xl font-black text-primary-900 tracking-tight">{viewBankDetails.user?.bankAccount?.bankName || 'AWAITING REGISTRY'}</p>
                                    </div>

                                    <div className="p-8 bg-primary-900 rounded-[2.5rem] border border-primary-800 relative group overflow-hidden shadow-2xl shadow-primary-900/30">
                                        <div className="absolute top-0 right-0 w-40 h-40 bg-accent-500/20 blur-[60px] rounded-full -mr-20 -mt-20 group-hover:scale-150 transition-transform duration-700"></div>
                                        <label className="text-[10px] font-black uppercase text-primary-300 tracking-[4px] block mb-4 relative z-10">Institutional IBAN / Account Node</label>
                                        <div className="flex items-center justify-between relative z-10">
                                            <p className="text-3xl font-mono font-black text-white leading-none tracking-tight">{viewBankDetails.user?.bankAccount?.accountNumber || 'MISSING'}</p>

                                            {viewBankDetails.user?.bankAccount?.accountNumber && (
                                                <button
                                                    onClick={() => {
                                                        navigator.clipboard.writeText(viewBankDetails.user.bankAccount.accountNumber);
                                                        toast.success("Identity String cataloged.");
                                                    }}
                                                    className="p-3 bg-white/10 hover:bg-white text-white hover:text-primary-900 shadow-xl rounded-2xl transition-all hover:scale-110 active:scale-90 border border-white/10"
                                                    title="Catalog ID"
                                                >
                                                    <ClipboardDocumentIcon className="h-6 w-6" />
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <div className="p-8 bg-secondary-50/50 rounded-[2rem] border border-secondary-100">
                                        <label className="text-[10px] font-black uppercase text-secondary-400 tracking-[3px] block mb-3">Beneficiary Authorized Identity</label>
                                        <p className="text-lg font-bold text-primary-900 tracking-tight">{viewBankDetails.user?.bankAccount?.accountHolderName || viewBankDetails.user?.fullName || 'N/A'}</p>
                                    </div>
                                </div>

                                <Button
                                    className="w-full bg-primary-900 text-white rounded-[2rem] h-20 font-black uppercase tracking-[4px] text-xs shadow-2xl transition-all transform hover:scale-[1.03] active:scale-95 border-none"
                                    onClick={() => setViewBankDetails(null)}
                                >
                                    Dismiss Audit Ledger
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default FinanceManagerDashboard;
