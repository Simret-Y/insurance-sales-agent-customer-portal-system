import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api, { BASE_URL } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import { toast } from "react-toastify";
import moment from "moment";
import {
    CheckCircleIcon, XCircleIcon, ClockIcon, DocumentTextIcon,
    ChatBubbleLeftRightIcon, MapPinIcon, ShieldExclamationIcon,
    EnvelopeIcon, PhoneIcon
} from "@heroicons/react/24/outline";
import ContextualChat from "../../components/features/ContextualChat";

const ClaimDetailsPage = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [claim, setClaim] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [note, setNote] = useState("");
    const [approvedAmount, setApprovedAmount] = useState("");

    const isStaff = ["admin", "claim_officer", "underwriter"].includes(user.role);

    const fetchClaim = async () => {
        try {
            const res = await api.get(`/claims/${id}`);
            setClaim(res.data.claim);
            if (res.data.claim.estimatedLoss) {
                setApprovedAmount(res.data.claim.estimatedLoss.toString());
            }
        } catch (error) {
            toast.error("Failed to load claim");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClaim();
    }, [id]);

    const handleStatusUpdate = async (status) => {
        if (!window.confirm(`Are you sure you want to mark this claim as ${status}?`)) return;

        setActionLoading(true);
        try {
            // PATCH was used in existing route
            await api.patch(`/claims/${id}/status`, {
                status,
                note,
                approvedAmount: status === 'approved' ? parseFloat(approvedAmount) : undefined
            });
            toast.success(`Claim marked as ${status}`);
            setNote("");
            fetchClaim();
        } catch (error) {
            toast.error("Failed to update status");
        } finally {
            setActionLoading(false);
        }
    };

    const handleAddNote = async () => {
        if (!note.trim()) return;

        try {
            await api.post(`/claims/${id}/notes`, { note });
            toast.success("Note added");
            setNote("");
            fetchClaim();
        } catch (error) {
            toast.error("Failed to add note");
        }
    };

    if (loading) return <div className="p-8 text-center animate-pulse">Loading Claim Details...</div>;
    if (!claim) return <div className="p-8 text-center text-red-500">Claim not found</div>;

    const getStatusColor = (status) => {
        switch (status) {
            case 'approved': return 'bg-green-100 text-green-800 border-green-200';
            case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
            case 'escalated': return 'bg-orange-100 text-orange-800 border-orange-200';
            case 'under_review': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            default: return 'bg-blue-100 text-gray-800 border-gray-200';
        }
    };

    const getCategoryColor = (cat) => {
        switch (cat) {
            case 'motor': return 'bg-primary-50 text-primary-700 border-primary-100';
            case 'machinery': return 'bg-orange-50 text-orange-700 border-orange-100';
            case 'carrier': return 'bg-purple-50 text-purple-700 border-purple-100';
            case 'workmen': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
            default: return 'bg-gray-50 text-gray-600 border-gray-100';
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6 pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <h1 className="text-2xl font-bold text-gray-900">Claim #{claim.claimNumber}</h1>
                        <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full border ${getStatusColor(claim.status)}`}>
                            {claim.status.replace("_", " ")}
                        </span>
                        {claim.incidentCategory && claim.incidentCategory !== 'accident' && (
                            <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full border ${getCategoryColor(claim.incidentCategory)}`}>
                                {claim.incidentCategory}
                            </span>
                        )}
                    </div>
                    <p className="text-gray-500 text-sm">
                        Submitted on {moment(claim.createdAt).format("MMM D, YYYY")} • Policy: <span className="font-mono font-medium text-gray-700">{claim.policyId?.policyNumber}</span>
                    </p>
                    {['approved', 'partially_approved', 'paid', 'closed'].includes(claim.status) && claim.assignedOfficerId && (
                        <div className="mt-3 flex items-center gap-2">
                            <div className="h-6 w-6 rounded-full bg-green-100 flex items-center justify-center">
                                <CheckCircleIcon className="h-4 w-4 text-green-600" />
                            </div>
                            <span className="text-sm font-bold text-green-700">
                                This claim was approved by <span className="underline decoration-green-300">{claim.assignedOfficerId.fullName}</span>
                            </span>
                        </div>
                    )}
                </div>

                {isStaff && claim.status === 'submitted' && (
                    <div className="flex gap-3">
                        <Button
                            className="bg-yellow-500 hover:bg-yellow-600 text-white border-none"
                            onClick={() => handleStatusUpdate('under_review')}
                            isLoading={actionLoading}
                        >
                            Start Review
                        </Button>
                    </div>
                )}

                {isStaff && claim.status === 'under_review' && (
                    <div className="flex gap-3">
                        <Button
                            className="bg-green-600 hover:bg-green-700 text-white border-none"
                            onClick={() => handleStatusUpdate('approved')}
                            isLoading={actionLoading}
                        >
                            <CheckCircleIcon className="h-5 w-5 mr-2" />
                            Approve
                        </Button>
                        <div className="flex flex-col justify-center">
                            <input
                                type="number"
                                value={approvedAmount}
                                onChange={(e) => setApprovedAmount(e.target.value)}
                                placeholder="Confirmed Amount"
                                className="w-32 text-sm border-gray-300 rounded-lg shadow-sm focus:ring-green-500 focus:border-green-500 p-2"
                            />
                        </div>
                        <Button
                            variant="outline"
                            className="text-red-600 border-red-200 hover:bg-red-50"
                            onClick={() => handleStatusUpdate('rejected')}
                            isLoading={actionLoading}
                        >
                            <XCircleIcon className="h-5 w-5 mr-2" />
                            Reject
                        </Button>
                        <Button
                            variant="outline"
                            className="text-orange-600 border-orange-200 hover:bg-orange-50"
                            onClick={() => handleStatusUpdate('escalated')}
                            isLoading={actionLoading}
                        >
                            <ShieldExclamationIcon className="h-5 w-5 mr-2" />
                            Escalate
                        </Button>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Left Column: Details */}
                <div className="md:col-span-2 space-y-6">
                    <Card title="Incident Details">
                        <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="text-sm text-gray-500 block">Date & Time</label>
                                <div className="font-medium">{moment(claim.incidentDate).format("MMM D, YYYY")} {claim.incidentTime || ""}</div>
                            </div>
                            <div>
                                <label className="text-sm text-gray-500 block">Location</label>
                                <div className="font-medium flex items-center">
                                    <MapPinIcon className="h-4 w-4 mr-1 text-gray-400" />
                                    {typeof claim.incidentLocation === 'object' ? claim.incidentLocation?.address : claim.incidentLocation}
                                </div>
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-sm text-gray-500 block">Description</label>
                                <p className="text-gray-900 mt-1 bg-gray-50 p-3 rounded-lg border border-gray-100">
                                    {claim.incidentDescription}
                                </p>
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-sm text-gray-500 block">Type of Loss</label>
                                <div className="font-medium capitalize">{claim.typeOfLoss}</div>
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-sm text-gray-500 block">Estimated Loss Amount</label>
                                <div className="font-bold text-lg text-primary-600">ETB {claim.estimatedLoss?.toLocaleString()}</div>
                            </div>
                        </div>
                    </Card>

                    {claim.metadata?.customFields && Object.keys(claim.metadata.customFields).length > 0 && (
                        <Card title="Detailed Particulars (From PDF Notification Form)">
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                                {Object.entries(claim.metadata.customFields).map(([key, value]) => {
                                    if (!value || value === "") return null;
                                    const readableKey = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                                    return (
                                        <div key={key} className="border-b border-gray-50 pb-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">{readableKey}</label>
                                            <div className="text-sm font-semibold text-slate-700 mt-1">{typeof value === 'object' ? JSON.stringify(value) : value}</div>
                                        </div>
                                    );
                                })}
                            </div>
                        </Card>
                    )}

                    <Card title="Evidence & Documents">
                        <div className="p-4">
                            {claim.documents?.length === 0 ? (
                                <p className="text-gray-500 text-sm">No documents uploaded.</p>
                            ) : (
                                <div className="grid grid-cols-1 divide-y">
                                    {claim.documents.map((doc, idx) => (
                                        <div key={idx} className="flex items-center justify-between py-3">
                                            <div className="flex items-center">
                                                <DocumentTextIcon className="h-8 w-8 text-primary-200 mr-3" />
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900 truncate max-w-xs">{doc.name}</div>
                                                    <div className="text-xs text-gray-500">{moment(doc.uploadedAt).fromNow()}</div>
                                                </div>
                                            </div>
                                            <a
                                                href={`${BASE_URL}${doc.fileUrl}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-sm text-primary-600 font-medium hover:underline"
                                            >
                                                View
                                            </a>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </Card>
                </div>

                {/* Right Column: Timeline & Notes */}
                <div className="space-y-6">
                    {/* Staff View: Customer Details */}
                    {["admin", "agent", "underwriter", "claim_officer"].includes(user.role) && claim.customerId && (
                        <Card title="Policy Holder">
                            <div className="p-4 space-y-4">
                                <div className="flex items-center gap-4">
                                    <div className="h-12 w-12 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-xl uppercase">
                                        {claim.customerId.fullName?.charAt(0) || 'U'}
                                    </div>
                                    <div>
                                        <div className="font-bold text-gray-900">{claim.customerId.fullName}</div>
                                        <div className="text-xs text-gray-500">Customer</div>
                                    </div>
                                </div>
                                <div className="border-t border-gray-100 pt-4 space-y-3">
                                    <div className="flex items-center gap-3 text-sm text-gray-600">
                                        <EnvelopeIcon className="h-4 w-4 text-gray-400" />
                                        <a href={`mailto:${claim.customerId.email}`} className="hover:text-primary-600 hover:underline truncate">{claim.customerId.email}</a>
                                    </div>
                                    {claim.customerId.phone && (
                                        <div className="flex items-center gap-3 text-sm text-gray-600">
                                            <PhoneIcon className="h-4 w-4 text-gray-400" />
                                            <a href={`tel:${claim.customerId.phone}`} className="hover:text-primary-600 hover:underline">{claim.customerId.phone}</a>
                                        </div>
                                    )}
                                </div>
                                <div className="pt-3 border-t border-gray-100 space-y-2">
                                    <a
                                        href={`mailto:${claim.customerId.email}`}
                                        className="w-full text-xs px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-center gap-2"
                                    >
                                        <EnvelopeIcon className="h-4 w-4" />
                                        Send Email
                                    </a>
                                    {claim.customerId.phone && (
                                        <a
                                            href={`tel:${claim.customerId.phone}`}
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

                    <Card title="Claim Timeline">
                        <div className="p-4 relative border-l-2 border-gray-100 ml-4 space-y-6">
                            {claim.timeline?.map((event, idx) => (
                                <div key={idx} className="ml-6 relative">
                                    <span className="absolute -left-[33px] bg-white h-4 w-4 rounded-full border-2 border-primary-500"></span>
                                    <h4 className="text-sm font-bold text-gray-900 capitalize">{event.status.replace("_", " ")}</h4>
                                    <p className="text-xs text-gray-500 mt-1">{event.description}</p>
                                    <p className="text-[10px] text-gray-400 mt-1">{moment(event.timestamp).format("MMM D, HH:mm")}</p>
                                </div>
                            ))}
                        </div>
                    </Card>

                    <ContextualChat entityId={claim._id} entityModel="Claim" title="Claim Discussion" />

                    {isStaff && (
                        <Card title="Officer Notes">
                            <div className="p-4 max-h-60 overflow-y-auto space-y-4 bg-gray-50 border-b border-gray-100">
                                {claim.notes?.length === 0 && <p className="text-sm text-gray-400 italic">No notes yet.</p>}
                                {claim.notes?.map((note, idx) => (
                                    <div key={idx} className="bg-white p-3 rounded-lg shadow-sm border border-gray-100 text-sm">
                                        <p className="text-gray-800">{note.content}</p>
                                        <div className="mt-2 flex justify-between items-center text-xs text-gray-400">
                                            <span>{note.author?.fullName || "Officer"}</span>
                                            <span>{moment(note.createdAt).fromNow()}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="p-4">
                                <textarea
                                    className="w-full text-sm border-gray-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500 p-2"
                                    rows="3"
                                    placeholder="Add an internal note..."
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                ></textarea>
                                <Button
                                    size="sm"
                                    className="mt-2 w-full"
                                    onClick={isStaff ? handleAddNote : () => handleStatusUpdate(claim.status)} // Hack to reuse logic or just separate it
                                >
                                    {isStaff ? "Add Internal Note" : "Update"}
                                </Button>
                            </div>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ClaimDetailsPage;
