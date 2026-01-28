import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { Link } from "react-router-dom";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import FinancialManager from "../../components/dashboard/admin/FinancialManager";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import { toast } from "react-toastify";
import moment from "moment";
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
    ClipboardDocumentIcon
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
            console.log("[DEBUG] Overall Stats from backend:", statsRes.data);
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

            console.log(`[DEBUG] Attempting to process ${type} with ID: ${id}`);
            if (method === 'post') await api.post(endpoint, body);
            else await api.patch(endpoint, body);

            toast.success(`${type} processing completed!`);
            console.log(`[DEBUG] ${type} processing successful, fetching updated payout data...`);
            await fetchPayoutData(); // Ensure this completes
            console.log(`[DEBUG] Payout data fetched. Current pendingPayouts.claims length: ${pendingPayouts.claims.length}`);
        } catch (err) {
            console.error(`[DEBUG] Processing failed:`, err);
            toast.error(`Processing failed: ${err.response?.data?.message || err.message}`);
        }
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'claims':
                return (
                    <Card className="p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-gray-900">Pending Claim Payouts</h3>
                            <Button size="sm" variant="outline" onClick={fetchPayoutData}>Refresh</Button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b text-gray-400 text-[10px] font-black uppercase tracking-widest">
                                        <th className="pb-3 px-4">Claim #</th>
                                        <th className="pb-3 px-4">Claimant</th>
                                        <th className="pb-3 px-4">Approved By</th>
                                        <th className="pb-3 px-4">Bank Details</th>
                                        <th className="pb-3 px-4">Amount</th>
                                        <th className="pb-3 px-4 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {pendingPayouts.claims.filter(c => c.paymentStatus !== 'payment_made').length > 0 ? pendingPayouts.claims.filter(c => c.paymentStatus !== 'payment_made').map(claim => (
                                        <tr key={claim._id} className="hover:bg-gray-50 transition-colors">
                                            <td className="py-4 px-4 font-mono text-sm">{claim.claimNumber}</td>
                                            <td className="py-4 px-4 font-bold text-gray-900">
                                                {claim.customerId?.fullName || 'N/A'}
                                                {claim.customerId && (
                                                    <Link to={`/dashboard/users/${claim.customerId._id}`} className="block text-xs text-primary-600 hover:underline mt-1">
                                                        View Details
                                                    </Link>
                                                )}
                                            </td>
                                            <td className="py-4 px-4 text-xs font-medium text-gray-600">
                                                {claim.assignedOfficerId?.fullName || "Admin"}
                                            </td>
                                            <td className="py-4 px-4 text-xs">
                                                <div className="font-bold text-gray-900">{claim.customerId?.bankAccount?.bankName || 'N/A'}</div>
                                                <div className="font-mono text-gray-500">{claim.customerId?.bankAccount?.accountNumber || 'Add details'}</div>
                                            </td>
                                            <td className="py-4 px-4 font-black text-emerald-600">ETB {claim.approvedAmount?.toLocaleString()}</td>
                                            <td className="py-4 px-4 text-right flex justify-end gap-2">
                                                <Button size="xs" variant="outline" onClick={() => setViewBankDetails({ user: claim.customerId, type: 'Claimant' })}>
                                                    <EyeIcon className="h-4 w-4" />
                                                </Button>
                                                <Button size="sm" onClick={() => handleProcessPayment('claim', claim._id, claim.approvedAmount)}>
                                                    Disburse
                                                </Button>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr><td colSpan="6" className="py-12 text-center text-gray-500 italic">No pending claim payouts</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                );

            case 'commissions':
                return (
                    <Card className="p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-gray-900">Agent Commission Payouts</h3>
                            <Button size="sm" variant="outline" onClick={fetchPayoutData}>Refresh</Button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b text-gray-400 text-[10px] font-black uppercase tracking-widest">
                                        <th className="pb-3 px-4">Agent</th>
                                        <th className="pb-3 px-4">Bank Details</th>
                                        <th className="pb-3 px-4">Amount</th>
                                        <th className="pb-3 px-4 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {pendingPayouts.commissions.length > 0 ?
                                        pendingPayouts.commissions.map(comm => (
                                            <tr key={comm._id} className="hover:bg-gray-50 transition-colors">
                                                <td className="py-4 px-4 text-sm font-bold text-gray-900">
                                                    {comm.agentId?.userId?.fullName || comm.agentId?.fullName || 'Agent'}
                                                </td>
                                                <td className="py-4 px-4 text-xs">
                                                    <div className="font-bold text-gray-900">{comm.agentId?.userId?.bankAccount?.bankName || 'N/A'}</div>
                                                    <div className="font-mono text-gray-500">{comm.agentId?.userId?.bankAccount?.accountNumber || 'Add details'}</div>
                                                </td>
                                                <td className="py-4 px-4 font-black text-indigo-600">ETB {comm.amount?.toLocaleString()}</td>
                                                <td className="py-4 px-4 text-right flex justify-end gap-2">
                                                    <Button size="xs" variant="outline" onClick={() => setViewBankDetails({ user: comm.agentId?.userId, type: 'Agent' })}>
                                                        <EyeIcon className="h-4 w-4" />
                                                    </Button>
                                                    <Button size="sm" className="bg-indigo-600" onClick={() => handleProcessPayment('commission', comm._id, comm.amount)}>
                                                        Pay Agent
                                                    </Button>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr><td colSpan="4" className="py-12 text-center text-gray-500 italic">No pending agent commissions</td></tr>
                                        )}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                );

            case 'referrals':
                return (
                    <Card className="p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-gray-900">Customer Referral Rewards</h3>
                            <Button size="sm" variant="outline" onClick={fetchPayoutData}>Refresh</Button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b text-gray-400 text-[10px] font-black uppercase tracking-widest">
                                        <th className="pb-3 px-4">Customer</th>
                                        <th className="pb-3 px-4">Bank Details</th>
                                        <th className="pb-3 px-4">Amount</th>
                                        <th className="pb-3 px-4 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {pendingPayouts.referrals.length > 0 ? pendingPayouts.referrals.map(payout => (
                                        <tr key={payout._id} className="hover:bg-gray-50 transition-colors">
                                            <td className="py-4 px-4">
                                                <p className="font-bold text-gray-900">{payout.userId?.fullName}</p>
                                                <p className="text-[10px] text-gray-500">{payout.userId?.email}</p>
                                            </td>
                                            <td className="py-4 px-4 text-xs">
                                                <div className="font-bold text-gray-900">{payout.userId?.bankAccount?.bankName || 'N/A'}</div>
                                                <div className="font-mono text-gray-500">{payout.userId?.bankAccount?.accountNumber || 'Add details'}</div>
                                            </td>
                                            <td className="py-4 px-4 font-black text-rose-600">ETB 100.00</td>
                                            <td className="py-4 px-4 text-right">
                                                <Button size="sm" className="bg-rose-600" onClick={() => handleProcessPayment('referral', payout._id, 100)}>
                                                    Pay Reward
                                                </Button>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr><td colSpan="4" className="py-12 text-center text-gray-500 italic">No pending referral payouts</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                );

            case 'policies':
                return (
                    <Card className="p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-gray-900">Pending Policy Activations</h3>
                            <Button size="sm" variant="outline" onClick={fetchPayoutData}>Refresh</Button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b text-gray-400 text-[10px] font-black uppercase tracking-widest">
                                        <th className="pb-3 px-4">Policy #</th>
                                        <th className="pb-3 px-4">Customer</th>
                                        <th className="pb-3 px-4">Premium</th>
                                        <th className="pb-3 px-4">Proof</th>
                                        <th className="pb-3 px-4 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {pendingPayouts.policies.length > 0 ? pendingPayouts.policies.map(policy => (
                                        <tr key={policy._id} className="hover:bg-gray-50 transition-colors">
                                            <td className="py-4 px-4">
                                                <p className="font-mono text-sm font-bold text-primary-600">{policy.policyNumber}</p>
                                                <p className="text-[10px] text-gray-500">{policy.productName}</p>
                                            </td>
                                            <td className="py-4 px-4">
                                                <p className="font-bold text-gray-900">{policy.customerId?.fullName}</p>
                                                <p className="text-[10px] text-gray-500">{policy.customerId?.email}</p>
                                            </td>
                                            <td className="py-4 px-4 font-black text-gray-900">ETB {policy.premiumBreakdown?.totalPayable?.toLocaleString()}</td>
                                            <td className="py-4 px-4">
                                                {policy.paymentReceipt?.url && (
                                                    <a
                                                        href={`${api.defaults.baseURL.replace('/api', '')}${policy.paymentReceipt.url}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center gap-1 text-[10px] font-bold text-primary-600 hover:underline bg-primary-50 px-2 py-1 rounded"
                                                    >
                                                        <TableCellsIcon className="h-3 w-3" />
                                                        VIEW RECEIPT
                                                    </a>
                                                )}
                                            </td>
                                            <td className="py-4 px-4 text-right flex justify-end gap-2">
                                                <Button size="xs" variant="outline" onClick={() => setViewBankDetails({ user: policy.customerId, type: 'Customer' })}>
                                                    <EyeIcon className="h-4 w-4" />
                                                </Button>
                                                <Button size="sm" className="bg-emerald-600" onClick={() => handleProcessPayment('policy', policy._id)}>
                                                    Verify & Activate
                                                </Button>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr><td colSpan="5" className="py-12 text-center text-gray-500 italic">No policies awaiting activation</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                );

            default:
                return null;
        }
    };

    return (
        <div className="space-y-8 animate-fade-in p-2">
            <div>
                <h1 className="text-3xl font-black text-gray-900">Finance Management</h1>
                <p className="text-gray-500 mt-1">Oversee company liquidity, settlements, and agent disbursements.</p>
            </div>

            {/* Overview Statistics */}
            {overallStats && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <Card className="p-6">
                        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Total Collections (24h)</p>
                        <h3 className="text-3xl font-black text-emerald-600">ETB {overallStats.totalCollections?.toLocaleString() || '0.00'}</h3>
                        <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                            <CheckCircleIcon className="h-4 w-4" /> Real-time data
                        </p>
                    </Card>
                    <Card className="p-6">
                        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Unreconciled Amount</p>
                        <h3 className="text-3xl font-black text-rose-600">ETB {overallStats.unreconciledAmount?.toLocaleString() || '0.00'}</h3>
                        <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                            <ExclamationCircleIcon className="h-4 w-4" /> Requires immediate attention
                        </p>
                    </Card>
                    <Card className="p-6">
                        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Pending Payouts</p>
                        <h3 className="text-3xl font-black text-blue-600">ETB {overallStats.pendingPayouts?.toLocaleString() || '0.00'}</h3>
                        <p className="text-xs text-gray-500 mt-2">Claims, Commissions, Referrals</p>
                    </Card>
                </div>
            )}

            {/* Navigation Tabs */}
            <div className="flex gap-2 bg-gray-100 p-1 rounded-2xl w-fit">
                {[
                    { id: 'policies', name: 'Policy Activations', icon: CheckCircleIcon },
                    { id: 'claims', name: 'Claim Payouts', icon: DocumentCheckIcon },
                    { id: 'commissions', name: 'Agent Commissions', icon: CurrencyDollarIcon },
                    { id: 'referrals', name: 'Referral Rewards', icon: UserGroupIcon }
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === tab.id
                            ? 'bg-white text-primary-600 shadow-sm'
                            : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'
                            }`}
                    >
                        <tab.icon className="h-5 w-5" />
                        {tab.name}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="py-20 flex justify-center">
                    <LoadingSpinner message="Fetching pending items..." />
                </div>
            ) : (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {renderTabContent()}
                </div>
            )}
            {viewBankDetails && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="bg-slate-50 p-4 border-b flex justify-between items-center">
                            <h3 className="text-lg font-bold text-slate-900">Bank Details</h3>
                            <button onClick={() => setViewBankDetails(null)} className="p-1 hover:bg-slate-200 rounded-full transition-colors">
                                <ArrowPathIcon className="h-5 w-5 rotate-45" />
                            </button>
                        </div>
                        <div className="p-6 space-y-6">
                            <div className="text-center">
                                <div className="h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <BanknotesIcon className="h-8 w-8 text-slate-500" />
                                </div>
                                <h4 className="text-xl font-black text-slate-900">{viewBankDetails.user?.fullName || 'Unknown Name'}</h4>
                                <p className="text-sm text-slate-500">{viewBankDetails.type}</p>
                            </div>

                            <div className="space-y-4">
                                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Bank Name</label>
                                    <p className="text-lg font-bold text-slate-800">{viewBankDetails.user?.bankAccount?.bankName || 'Not Provided'}</p>
                                </div>
                                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 relative group">
                                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Account Number</label>
                                    <p className="text-lg font-mono font-bold text-slate-800">{viewBankDetails.user?.bankAccount?.accountNumber || 'Not Provided'}</p>
                                    {viewBankDetails.user?.bankAccount?.accountNumber && (
                                        <button
                                            onClick={() => {
                                                navigator.clipboard.writeText(viewBankDetails.user.bankAccount.accountNumber);
                                                toast.success("Account number copied!");
                                            }}
                                            className="absolute top-4 right-4 p-2 bg-white shadow-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-100"
                                            title="Copy Account Number"
                                        >
                                            <ClipboardDocumentIcon className="h-4 w-4 text-slate-600" />
                                        </button>
                                    )}
                                </div>
                                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Account Holder</label>
                                    <p className="text-sm font-bold text-slate-800">{viewBankDetails.user?.bankAccount?.accountHolderName || viewBankDetails.user?.fullName || 'N/A'}</p>
                                </div>
                            </div>
                        </div>
                        <div className="p-4 bg-slate-50 border-t">
                            <Button className="w-full" onClick={() => setViewBankDetails(null)}>Close</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FinanceManagerDashboard;
