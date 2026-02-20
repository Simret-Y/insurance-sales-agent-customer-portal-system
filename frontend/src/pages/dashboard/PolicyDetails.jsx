import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import { toast } from "react-toastify";
import moment from "moment";
import {
    ClockIcon, CheckCircleIcon, XCircleIcon, CurrencyDollarIcon,
    ArrowPathIcon, DocumentArrowDownIcon, ShieldCheckIcon, CalendarIcon, CreditCardIcon,
    ExclamationCircleIcon,
    PaperClipIcon,
    EyeIcon,
    UserGroupIcon,
    EnvelopeIcon,
    PhoneIcon
} from "@heroicons/react/24/outline";
import { BASE_URL } from "../../services/api";
import ContextualChat from "../../components/features/ContextualChat";

const PolicyDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [policy, setPolicy] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    const fetchPolicy = async () => {
        try {
            // Re-using general fetch or specific endpoint if available
            // Since we don't have a specific single fetch in policies.js yet, likely need to filter from list or add endpoint
            // BUT, usually GET /policies/:id is standard. Let's assume (or I might need to add it to backend!)
            // Wait, I didn't add GET /:id to policies.js. I should check if I missed it or need to add it.
            // Looking at previous valid file view of policies.js (Step 221), there is NO GET /:id. 
            // I MUST ADD IT.

            // For now, I will use Query params on the list endpoint or just add the endpoint to backend. 
            // Adding endpoint is better.
            const res = await api.get(`/policies/${id}`);
            setPolicy(res.data.policy);
        } catch (error) {
            console.error(error);
            // toast.error("Failed to load policy details");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPolicy();
    }, [id]);

    const handleAction = async (action, endpoint, body = {}, method = 'put') => {
        if (!window.confirm(`Are you sure you want to ${action} this policy?`)) return;

        setActionLoading(true);
        try {
            if (method === 'patch') {
                await api.patch(endpoint, body);
            } else if (method === 'post') {
                await api.post(endpoint, body);
            } else {
                await api.put(endpoint, body);
            }
            toast.success(`Policy ${action}d successfully`);
            fetchPolicy();
        } catch (error) {
            toast.error(`Failed to ${action} policy`);
            console.error(`Error during ${action}:`, error);
        } finally {
            setActionLoading(false);
        }
    };

    const handleRenew = async () => {
        if (!window.confirm("Generate renewal draft for this policy?")) return;
        setActionLoading(true);
        try {
            const res = await api.post(`/policies/${id}/renew`);
            toast.success("Renewal draft created");
            navigate(`/dashboard/policies/${res.data.policy._id}`);
        } catch (error) {
            toast.error("Renewal failed");
        } finally {
            setActionLoading(false);
        }
    };

    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('mobile_money');
    const [isPaying, setIsPaying] = useState(false);
    const [receiptFile, setReceiptFile] = useState(null);

    const handlePayment = async () => {
        if (!receiptFile) {
            toast.warn("Please attach your payment receipt first.");
            return;
        }

        setIsPaying(true);
        try {
            const formData = new FormData();
            formData.append("receipt", receiptFile);
            formData.append("paymentMethod", paymentMethod);

            await api.patch(`/policies/${id}/attach-receipt`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            toast.success("Receipt uploaded! Awaiting underwriter verification.");
            setShowPaymentModal(false);
            setReceiptFile(null);
            fetchPolicy();
        } catch (error) {
            toast.error("Upload Failed: " + (error.response?.data?.message || "Unknown error"));
        } finally {
            setIsPaying(false);
        }
    };

    const handleAcceptPremium = async () => {
        if (!window.confirm("Do you accept the revised premium for this policy?")) return;
        setActionLoading(true);
        try {
            await api.patch(`/policies/${id}/accept-premium`);
            toast.success("Premium accepted! You can now proceed to payment.");
            fetchPolicy();
        } catch (error) {
            toast.error("Acceptance failed");
        } finally {
            setActionLoading(false);
        }
    };

    const handleApproveQuote = async () => {
        if (!window.confirm("Approve this policy with the current premium?")) return;
        setActionLoading(true);
        try {
            await api.patch(`/policies/${id}/approve-quote`);
            toast.success("Policy quote approved!");
            fetchPolicy();
        } catch (error) {
            toast.error("Approval failed");
        } finally {
            setActionLoading(false);
        }
    };

    const handleRejectProposal = async () => {
        if (!window.confirm("Are you sure you want to reject this premium adjustment? This may lead to policy cancellation.")) return;
        handleAction('reject proposal', `/policies/${id}/status`, { status: 'cancelled', statusReason: 'Customer rejected premium adjustment' }, 'patch');
    };

    const handleContactCenter = () => {
        toast.info("Connecting you to our contact center...");
        setTimeout(() => navigate('/contact'), 1000);
    };

    const handleActivate = async () => {
        if (!window.confirm("Are you sure you have verified the payment and want to activate this policy?")) return;

        setActionLoading(true);
        try {
            await api.patch(`/policies/${id}/activate`, { notes: "Payment verified by underwriter" });
            toast.success("Policy activated successfully!");
            fetchPolicy();
        } catch (error) {
            toast.error("Activation failed");
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading policy details...</div>;
    if (!policy) return <div className="p-8 text-center text-red-500">Policy not found</div>;

    const getStatusColor = (status) => {
        switch (status) {
            case 'active': return 'bg-green-100 text-green-800 border-green-200';
            case 'pending_payment': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'expired': return 'bg-gray-100 text-gray-800 border-gray-200';
            case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
            default: return 'bg-blue-100 text-blue-800 border-blue-200';
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6 pb-12 relative font-sans">
            {/* Header / Status Banner */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <h1 className="text-2xl font-bold text-gray-900">{policy.productName}</h1>
                        <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full border ${getStatusColor(policy.status)}`}>
                            {policy.status?.replace("_", " ")}
                        </span>
                        {policy.incidentCategory && policy.incidentCategory !== 'accident' && (
                            <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full border bg-gray-50 text-gray-600 border-gray-100">
                                {policy.incidentCategory}
                            </span>
                        )}
                    </div>
                    {['active', 'pending_payment'].includes(policy.status) && (
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                            {policy.riskAssessment?.underwrittenBy && (
                                <div className="flex items-center gap-1.5 px-2 py-0.5 bg-blue-50 rounded-md border border-blue-100">
                                    <ShieldCheckIcon className="h-3 w-3 text-blue-500" />
                                    <span className="text-[9px] text-blue-700 font-black uppercase tracking-tight">Risk Approved by {policy.riskAssessment.underwrittenBy.fullName}</span>
                                </div>
                            )}
                            {policy.status === 'active' && policy.paymentReceipt?.verifiedBy && (
                                <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 rounded-md border border-emerald-100">
                                    <CheckCircleIcon className="h-3 w-3 text-emerald-500" />
                                    <span className="text-[9px] text-emerald-700 font-black uppercase tracking-tight">Payment Verified by {policy.paymentReceipt.verifiedBy.fullName}</span>
                                </div>
                            )}
                            {policy.status === 'pending_payment' && (
                                <div className="flex items-center gap-1.5 px-2 py-0.5 bg-amber-50 rounded-md border border-amber-100 italic">
                                    <ClockIcon className="h-3 w-3 text-amber-500" />
                                    <span className="text-[9px] text-amber-700 font-bold uppercase tracking-tight">Awaiting Finance Activation</span>
                                </div>
                            )}
                        </div>
                    )}
                    {policy.status === 'cancelled' && policy.statusChangedBy && (
                        <div className="mt-1 flex items-center gap-2">
                            <p className="text-[10px] text-red-600 font-bold tracking-widest uppercase">Policy Terminated</p>
                            <span className="text-gray-300">•</span>
                            <div className="flex items-center gap-1">
                                <UserGroupIcon className="h-3 w-3 text-gray-400" />
                                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">Cancelled by {policy.statusChangedBy.fullName}</span>
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex flex-wrap gap-3">
                    {policy.status === 'pending_payment' && ['customer', 'agent'].includes(user.role) && (
                        <Button
                            onClick={() => setShowPaymentModal(true)}
                            className="bg-green-600 hover:bg-green-700 shadow-lg shadow-green-600/20"
                        >
                            <CurrencyDollarIcon className="h-5 w-5 mr-2" />
                            Pay & Activate
                        </Button>
                    )}

                    {policy.status === 'under_review' && (
                        <>
                            {policy.subStatus === 'payment_verification' ? (
                                (user.role === 'finance_manager' || user.role === 'admin') && (
                                    <Button
                                        className="bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-600/20"
                                        onClick={handleActivate}
                                        isLoading={actionLoading}
                                    >
                                        <ShieldCheckIcon className="h-5 w-5 mr-2" />
                                        Verify & Activate Policy
                                    </Button>
                                )
                            ) : (
                                (user.role === 'underwriter' || user.role === 'admin') && (
                                    <>
                                        <Button
                                            className="bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/20"
                                            onClick={() => {
                                                const amount = prompt("Enter suggested Net Premium (ETB):", policy.premiumBreakdown?.netPremium);
                                                if (amount && !isNaN(amount)) {
                                                    handleAction('propose premium', `/policies/${id}/propose-premium`, { newPremium: parseFloat(amount), reason: "Underwriting audit suggested change" }, 'patch');
                                                }
                                            }}
                                            isLoading={actionLoading}
                                        >
                                            <CurrencyDollarIcon className="h-5 w-5 mr-2" />
                                            Adjust Premium
                                        </Button>
                                        <Button
                                            className="bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-600/20"
                                            onClick={handleApproveQuote}
                                            isLoading={actionLoading}
                                        >
                                            <CheckCircleIcon className="h-5 w-5 mr-2" />
                                            Approve Risk
                                        </Button>
                                    </>
                                )
                            )}
                        </>
                    )}

                    {['referred', 'quoted'].includes(policy.status) && (user.role === 'underwriter' || user.role === 'admin') && (
                        <>
                            <Button
                                className="bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-600/20"
                                onClick={() => handleAction('approve', `/policies/${id}/status`, { status: 'active', statusReason: 'Approved by Underwriter' })}
                                isLoading={actionLoading}
                            >
                                <CheckCircleIcon className="h-5 w-5 mr-2" />
                                Approve Risk
                            </Button>
                            <Button
                                className="bg-orange-500 hover:bg-orange-600 shadow-lg shadow-orange-500/20"
                                onClick={() => handleAction('refer', `/policies/${id}/status`, { status: 'referred', statusReason: 'Referred for Senior Review' })}
                                isLoading={actionLoading}
                            >
                                <ExclamationCircleIcon className="h-5 w-5 mr-2" />
                                Refer
                            </Button>
                            <Button
                                className="bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/20"
                                onClick={() => {
                                    const amount = prompt("Enter suggested Net Premium (ETB):", policy.premiumBreakdown?.netPremium);
                                    if (amount && !isNaN(amount)) {
                                        handleAction('propose premium', `/policies/${id}/propose-premium`, { newPremium: parseFloat(amount), reason: "Underwriting audit suggested change" });
                                    }
                                }}
                                isLoading={actionLoading}
                            >
                                <CurrencyDollarIcon className="h-5 w-5 mr-2" />
                                Adjust Premium
                            </Button>
                        </>
                    )}

                    {policy.status === 'active' && (
                        <>
                            <Button
                                variant="outline"
                                onClick={handleRenew}
                                isLoading={actionLoading}
                            >
                                <ArrowPathIcon className="h-5 w-5 mr-2" />
                                Renew
                            </Button>
                            <Button
                                variant="outline"
                                className="text-red-600 border-red-200 hover:bg-red-50"
                                onClick={() => {
                                    const reason = prompt("Enter cancellation reason:");
                                    if (reason) handleAction('cancel', `/policies/${id}/cancel`, { reason });
                                }}
                                isLoading={actionLoading}
                            >
                                <XCircleIcon className="h-5 w-5 mr-2" />
                                Cancel
                            </Button>
                        </>
                    )}

                    <div className="flex gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-gray-500"
                            onClick={() => window.open(`${BASE_URL}/api/documents/policy/${id}?token=${localStorage.getItem('token')}`, '_blank')}
                        >
                            <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
                            Schedule
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-gray-500"
                            onClick={() => window.open(`${BASE_URL}/api/documents/invoice/${id}?token=${localStorage.getItem('token')}`, '_blank')}
                        >
                            <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
                            Invoice
                        </Button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main Info */}
                <div className="md:col-span-2 space-y-6">
                    {policy.subStatus === "premium_proposal" && (
                        <div className="bg-blue-50 border-2 border-blue-200 rounded-3xl p-6 flex flex-col md:flex-row justify-between items-center gap-6 animate-pulse">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-blue-100 rounded-2xl text-blue-600">
                                    <CurrencyDollarIcon className="h-8 w-8" />
                                </div>
                                <div>
                                    <h4 className="text-lg font-black text-blue-900">Premium Adjustment Proposed</h4>
                                    <p className="text-sm text-blue-700 font-medium">Underwriting team suggested a new premium: <span className="font-bold">ETB {policy.metadata?.proposedNetPremium?.toLocaleString()}</span> (Net)</p>
                                    <p className="text-[10px] text-blue-600 font-bold uppercase mt-1">Reason: {policy.statusReason}</p>
                                    {policy.metadata?.proposedBy && (
                                        <div className="flex items-center gap-1 mt-1">
                                            <UserGroupIcon className="h-3 w-3 text-blue-400" />
                                            <span className="text-[10px] text-blue-500 font-bold uppercase tracking-tighter">Proposed by {policy.metadata.proposedBy.fullName}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            {user.role === 'customer' && (
                                <div className="flex flex-wrap gap-3">
                                    <Button onClick={handleAcceptPremium} className="bg-blue-600 hover:bg-blue-700 whitespace-nowrap shadow-lg shadow-blue-600/20">
                                        Accept & Proceed
                                    </Button>
                                    <Button onClick={handleRejectProposal} variant="outline" className="bg-white text-red-600 border-red-200">
                                        Reject
                                    </Button>
                                    <Button onClick={handleContactCenter} variant="ghost" className="text-blue-600">
                                        Speak with Agent
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}
                    {policy.status === 'under_review' && policy.subStatus === 'awaiting_initial_review' && (
                        <div className="bg-amber-50 border-2 border-amber-200 rounded-3xl p-6 flex items-center gap-4">
                            <div className="p-3 bg-amber-100 rounded-2xl text-amber-600">
                                <ClockIcon className="h-8 w-8" />
                            </div>
                            <div>
                                <h4 className="text-lg font-black text-amber-900 uppercase">Awaiting Underwriter Review</h4>
                                <p className="text-sm text-amber-700 font-medium italic">Your policy is being reviewed by our specialists. You will be notified once the premium is confirmed.</p>
                            </div>
                        </div>
                    )}
                    <Card title="Coverage Details">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4">
                            <div>
                                <label className="text-sm text-gray-500 block mb-1 font-bold uppercase tracking-tighter">Sum Insured</label>
                                <div className="text-xl font-black text-slate-800">ETB {policy.sumInsured?.toLocaleString()}</div>
                            </div>
                            <div>
                                <label className="text-sm text-gray-500 block mb-1 font-bold uppercase tracking-tighter">Subject Matter</label>
                                <div className="font-semibold text-slate-700 bg-slate-50 p-2 rounded-lg border border-slate-100 italic">
                                    {policy.riskDetailsMotor?.make} {policy.riskDetailsMotor?.model} ({policy.riskDetailsMotor?.yearOfManufacture})
                                    {policy.riskDetailsProperty?.propertyType} - {policy.riskDetailsProperty?.location?.city}
                                </div>
                            </div>
                            <div className="md:col-span-2 border-t border-slate-50 pt-4">
                                <label className="text-sm text-gray-500 block mb-2 font-bold uppercase tracking-tighter">Coverage Period</label>
                                <div className="flex items-center gap-3 text-sm font-bold text-slate-600">
                                    <CalendarIcon className="h-5 w-5 text-primary-500" />
                                    <span>{moment(policy.inceptionDate).format("MMM D, YYYY")}</span>
                                    <span className="text-slate-300">→</span>
                                    <span>{moment(policy.expiryDate).format("MMM D, YYYY")}</span>
                                    <span className="bg-primary-50 text-primary-700 px-2 py-0.5 rounded text-[10px]">365 DAYS</span>
                                </div>
                            </div>
                        </div>
                    </Card>

                    <Card title="Premium & Payment Records">
                        <div className="p-4 space-y-4">
                            <div className="grid grid-cols-2 gap-4 pb-4 border-b border-gray-50">
                                <div>
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Net Risk Premium</label>
                                    <div className="text-lg font-bold text-gray-700">{policy.premiumBreakdown?.netPremium?.toLocaleString()} ETB</div>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Statutory Charges</label>
                                    <div className="text-lg font-bold text-gray-700">{(policy.premiumBreakdown?.taxes?.vat + policy.premiumBreakdown?.fees?.adminFee)?.toLocaleString()} ETB</div>
                                </div>
                            </div>
                            <div className="flex justify-between items-center py-2">
                                <span className="font-black text-gray-900 uppercase tracking-tight">Final Total Payable</span>
                                <span className="text-2xl font-black text-primary-600">{policy.premiumBreakdown?.totalPayable?.toLocaleString()} ETB</span>
                            </div>

                            {policy.paymentReceipt?.url && (
                                <div className="mt-4 p-5 bg-emerald-50/50 rounded-2xl border border-emerald-100 flex items-center justify-between group animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className="flex items-center gap-4">
                                        <div className="h-12 w-12 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600">
                                            <PaperClipIcon className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <span className="text-sm font-black text-emerald-800 uppercase tracking-tight block">Proof of Payment Attached</span>
                                            <p className="text-[10px] text-emerald-600 font-bold italic">
                                                Submitted {moment(policy.paymentReceipt.uploadedAt).fromNow()}
                                            </p>
                                        </div>
                                    </div>
                                    <a
                                        href={`${BASE_URL}${policy.paymentReceipt.url}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="h-10 w-10 rounded-full bg-white border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-sm hover:shadow-md hover:bg-emerald-600 hover:text-white transition-all"
                                        title="View Receipt"
                                    >
                                        <EyeIcon className="h-5 w-5" />
                                    </a>
                                </div>
                            )}
                        </div>
                    </Card>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6">
                    {/* Staff View: Customer Details */}
                    {['admin', 'agent', 'underwriter', 'claim_officer'].includes(user.role) && policy.customerId && (
                        <Card title="Policy Holder">
                            <div className="p-4 space-y-4">
                                <div className="flex items-center gap-4">
                                    <div className="h-12 w-12 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-xl uppercase">
                                        {policy.customerId.fullName?.charAt(0) || 'U'}
                                    </div>
                                    <div>
                                        <div className="font-bold text-gray-900">{policy.customerId.fullName}</div>
                                        <div className="text-xs text-gray-500">Customer</div>
                                    </div>
                                </div>
                                <div className="border-t border-gray-100 pt-4 space-y-3">
                                    <div className="flex items-center gap-3 text-sm text-gray-600">
                                        <EnvelopeIcon className="h-4 w-4 text-gray-400" />
                                        <a href={`mailto:${policy.customerId.email}`} className="hover:text-primary-600 hover:underline truncate">{policy.customerId.email}</a>
                                    </div>
                                    {policy.customerId.phone && (
                                        <div className="flex items-center gap-3 text-sm text-gray-600">
                                            <PhoneIcon className="h-4 w-4 text-gray-400" />
                                            <a href={`tel:${policy.customerId.phone}`} className="hover:text-primary-600 hover:underline">{policy.customerId.phone}</a>
                                        </div>
                                    )}
                                </div>
                                <div className="pt-3 border-t border-gray-100 space-y-2">
                                    <a
                                        href={`mailto:${policy.customerId.email}`}
                                        className="w-full text-xs px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-center gap-2"
                                    >
                                        <EnvelopeIcon className="h-4 w-4" />
                                        Send Email
                                    </a>
                                    {policy.customerId.phone && (
                                        <a
                                            href={`tel:${policy.customerId.phone}`}
                                            className="w-full text-xs px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                                        >
                                            <PhoneIcon className="h-4 w-4" />
                                            Call Customer
                                        </a>
                                    )}
                                </div>
                            </div>
                        </Card>
                    )}

                    <Card title="Activity Log">
                        <div className="relative border-l-2 border-slate-100 ml-4 space-y-8 py-2">
                            <div className="ml-8 relative">
                                <div className="absolute -left-[41px] bg-white h-5 w-5 rounded-full border-4 border-emerald-500 shadow-sm"></div>
                                <h4 className="text-sm font-black text-slate-800 uppercase tracking-tight">Policy Requested</h4>
                                <p className="text-[10px] font-bold text-slate-400 mt-0.5">{moment(policy.createdAt).format("MMM D, YYYY [@] HH:mm")}</p>
                            </div>

                            {policy.paymentReceipt?.url && (
                                <div className="ml-8 relative">
                                    <div className="absolute -left-[41px] bg-white h-5 w-5 rounded-full border-4 border-amber-400 shadow-sm"></div>
                                    <h4 className="text-sm font-black text-slate-800 uppercase tracking-tight">Payment Proof Uploaded</h4>
                                    <p className="text-[10px] font-bold text-slate-400 mt-0.5">{moment(policy.paymentReceipt.uploadedAt).format("MMM D, YYYY [@] HH:mm")}</p>
                                </div>
                            )}

                            {policy.status === 'active' && (
                                <div className="ml-8 relative">
                                    <div className="absolute -left-[41px] bg-white h-5 w-5 rounded-full border-4 border-blue-500 shadow-sm"></div>
                                    <h4 className="text-sm font-black text-slate-800 uppercase tracking-tight">Policy Activated</h4>
                                    <p className="text-[10px] font-bold text-slate-400 mt-0.5">Insurance Coverage Started</p>
                                </div>
                            )}
                        </div>
                    </Card>

                    <ContextualChat entityId={policy._id} entityModel="Policy" title="Policy Discussion" />

                    <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl p-6 text-white shadow-xl shadow-primary-900/20 relative overflow-hidden group">
                        <div className="relative z-10">
                            <ShieldCheckIcon className="h-10 w-10 text-primary-200 mb-4" />
                            <h3 className="font-black text-lg uppercase tracking-tight">Need Assistance?</h3>
                            <p className="text-xs text-primary-100 mt-2 leading-relaxed opacity-90 font-medium">Our agents are ready to verify your payment or answer coverage questions.</p>
                            <button className="mt-6 w-full py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-xs font-black uppercase tracking-widest transition-all backdrop-blur-sm">
                                Contact Support
                            </button>
                        </div>
                        <div className="absolute -right-8 -bottom-8 h-32 w-32 bg-white/5 rounded-full blur-2xl group-hover:bg-white/10 transition-all duration-700"></div>
                    </div>
                </div>
            </div>

            {/* PAYMENT MODAL OVERLAY */}
            {showPaymentModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
                    <div className="bg-white rounded-[2rem] w-full max-w-md shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8 duration-500">
                        <div className="p-8">
                            <div className="flex justify-between items-center mb-8">
                                <div>
                                    <h3 className="text-2xl font-black text-slate-800 tracking-tight">Make Payment</h3>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Transaction Security: Level 1</p>
                                </div>
                                <button
                                    onClick={() => setShowPaymentModal(false)}
                                    className="h-10 w-10 rounded-full bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors flex items-center justify-center"
                                >
                                    <XCircleIcon className="h-6 w-6" />
                                </button>
                            </div>

                            <div className="space-y-6">
                                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Outstanding Balance</span>
                                    <div className="text-4xl font-black text-slate-900 tracking-tighter">
                                        <span className="text-lg font-bold text-slate-400 mr-2">ETB</span>
                                        {policy.premiumBreakdown.totalPayable.toLocaleString()}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <button
                                        className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 ${paymentMethod === 'mobile_money' ? 'border-primary-500 bg-primary-50' : 'border-slate-100 hover:border-slate-200 bg-slate-50/50'}`}
                                        onClick={() => setPaymentMethod('mobile_money')}
                                    >
                                        <CreditCardIcon className={`h-6 w-6 ${paymentMethod === 'mobile_money' ? 'text-primary-600' : 'text-slate-400'}`} />
                                        <span className={`text-[10px] font-black uppercase tracking-widest ${paymentMethod === 'mobile_money' ? 'text-primary-700' : 'text-slate-500'}`}>Telebirr</span>
                                    </button>
                                    <button
                                        className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 ${paymentMethod === 'bank_transfer' ? 'border-primary-500 bg-primary-50' : 'border-slate-100 hover:border-slate-200 bg-slate-50/50'}`}
                                        onClick={() => setPaymentMethod('bank_transfer')}
                                    >
                                        <ArrowPathIcon className={`h-6 w-6 ${paymentMethod === 'bank_transfer' ? 'text-primary-600' : 'text-slate-400'}`} />
                                        <span className={`text-[10px] font-black uppercase tracking-widest ${paymentMethod === 'bank_transfer' ? 'text-primary-700' : 'text-slate-500'}`}>Bank</span>
                                    </button>
                                </div>

                                <div className="relative group">
                                    <input
                                        type="file"
                                        id="receipt-upload"
                                        className="hidden"
                                        onChange={(e) => setReceiptFile(e.target.files[0])}
                                        accept="image/*,.pdf"
                                    />
                                    <label
                                        htmlFor="receipt-upload"
                                        className={`flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-3xl cursor-pointer transition-all ${receiptFile ? 'border-emerald-300 bg-emerald-50/30' : 'border-slate-200 hover:border-primary-300 bg-slate-50/50 hover:bg-slate-50'}`}
                                    >
                                        {receiptFile ? (
                                            <>
                                                <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
                                                    <CheckCircleIcon className="h-6 w-6" />
                                                </div>
                                                <span className="text-sm font-black text-emerald-800 text-center line-clamp-1 px-4">{receiptFile.name}</span>
                                                <span className="text-[10px] font-bold text-emerald-600 uppercase mt-1">Ready to Upload</span>
                                            </>
                                        ) : (
                                            <>
                                                <PaperClipIcon className="h-8 w-8 text-slate-300 mb-3" />
                                                <span className="text-sm font-bold text-slate-600">Attach Payment Receipt</span>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Image or PDF (Required)</p>
                                            </>
                                        )}
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="p-8 bg-slate-50 border-t border-slate-100">
                            <Button
                                size="lg"
                                className="w-full h-14 rounded-2xl text-md font-black uppercase tracking-widest shadow-xl shadow-primary-600/20"
                                onClick={handlePayment}
                                isLoading={isPaying}
                            >
                                Confirm & Submit Proof
                            </Button>
                            <div className="flex items-center justify-center gap-2 mt-4">
                                <ShieldCheckIcon className="h-4 w-4 text-slate-400" />
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Awaiting Verification After Submit</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PolicyDetailsPage;
