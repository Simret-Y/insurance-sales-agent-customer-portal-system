import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { Link, useLocation } from "react-router-dom";
import Button from "../../components/common/Button";
import {
    PlusIcon,
    ClockIcon,
    CheckCircleIcon,
    XCircleIcon,
    MagnifyingGlassIcon,
    TableCellsIcon,
    Squares2X2Icon,
    FunnelIcon,
    UserIcon
} from "@heroicons/react/24/outline";
import { motion } from "framer-motion";
import moment from "moment";

const ClaimsPage = () => {
    const { user } = useAuth();
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const filterStatus = searchParams.get('status');
    const filterPriority = searchParams.get('priority');
    const filterFlagged = searchParams.get('flagged');

    const [claims, setClaims] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState("board"); // 'board' or 'list'

    const isCustomer = user.role === "customer";
    const isAdmin = user.role === "admin";
    const isAgent = user.role === "agent";

    useEffect(() => {
        const fetchClaims = async () => {
            try {
                let endpoint = isCustomer ? "/claims/my-claims" : "/claims";

                // Add filters if present
                const params = new URLSearchParams();
                if (filterStatus) params.append('status', filterStatus);
                if (filterPriority) params.append('priority', filterPriority);
                if (filterFlagged === 'true') params.append('flagged', 'true');

                const queryString = params.toString();
                if (queryString) endpoint += (endpoint.includes('?') ? '&' : '?') + queryString;

                const response = await api.get(endpoint);
                setClaims(response.data.claims);
            } catch (error) {
                console.error("Failed to fetch claims");
                if (!isCustomer) setClaims([]);
            } finally {
                setLoading(false);
            }
        };
        fetchClaims();
    }, [user.role, isCustomer, filterStatus, filterPriority, filterFlagged]);

    // Group claims by status
    const columns = {
        submitted: { label: "Submitted", icon: ClockIcon, color: "bg-blue-50 text-blue-600", border: "border-blue-200" },
        review: { label: "In Review", icon: MagnifyingGlassIcon, color: "bg-yellow-50 text-yellow-600", border: "border-yellow-200" },
        approved: { label: "Approved", icon: CheckCircleIcon, color: "bg-green-50 text-green-600", border: "border-green-200" },
        rejected: { label: "Rejected", icon: XCircleIcon, color: "bg-red-50 text-red-600", border: "border-red-200" }
    };

    // Group claims by status mapping
    const getColumnClaims = (colStatus) => {
        return claims.filter(c => {
            if (colStatus === 'submitted') return ['submitted', 'acknowledged'].includes(c.status);
            if (colStatus === 'review') return ['under_review', 'assessment_scheduled', 'assessment_completed', 'documents_requested', 'escalated'].includes(c.status);
            if (colStatus === 'approved') return ['approved', 'partially_approved', 'paid', 'closed'].includes(c.status);
            if (colStatus === 'rejected') return c.status === 'rejected';
            return c.status === colStatus;
        });
    };

    if (loading) return <div className="p-8 text-center">Loading claims data...</div>;

    return (
        <div className="h-[calc(100vh-8rem)] flex flex-col font-sans">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 font-heading">
                        {isCustomer ? "Claims Situation Room" : "Claims Registry"}
                    </h1>
                    <p className="text-gray-500 text-sm">
                        {isCustomer ? "Visualizing your claim lifecycle." : "Manage and track all system claims."}
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    {/* View Toggles */}
                    <div className="bg-white p-1 rounded-lg border border-gray-200 flex">
                        <button
                            onClick={() => setViewMode("board")}
                            className={`p-2 rounded-md transition-colors ${viewMode === "board" ? "bg-gray-100 text-gray-900" : "text-gray-400 hover:text-gray-600"}`}
                            title="Kanban Board"
                        >
                            <Squares2X2Icon className="h-5 w-5" />
                        </button>
                        <button
                            onClick={() => setViewMode("list")}
                            className={`p-2 rounded-md transition-colors ${viewMode === "list" ? "bg-gray-100 text-gray-900" : "text-gray-400 hover:text-gray-600"}`}
                            title="List View"
                        >
                            <TableCellsIcon className="h-5 w-5" />
                        </button>
                    </div>

                    {isCustomer && (
                        <Link to="/dashboard/claims/new">
                            <Button className="shadow-lg shadow-primary-600/30">
                                <PlusIcon className="h-5 w-5 mr-2" />
                                File New Claim
                            </Button>
                        </Link>
                    )}
                    {!isCustomer && (
                        <Button variant="outline" className="gap-2">
                            <FunnelIcon className="h-4 w-4" /> Filter
                        </Button>
                    )}
                </div>
            </div>

            {claims.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
                    <CheckCircleIcon className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                    <h3 className="text-lg font-bold text-gray-900">No Claims Found</h3>
                    <p className="text-gray-500">
                        {isCustomer ? "You haven't filed any claims yet." : "There are no claims in the system matching your criteria."}
                    </p>
                    {isCustomer && (
                        <Link to="/dashboard/claims/new" className="mt-4 inline-block">
                            <Button>File a Claim</Button>
                        </Link>
                    )}
                </div>
            ) : (
                <>
                    {viewMode === 'board' ? (
                        <div className="flex-1 overflow-x-auto pb-4">
                            <div className="flex gap-6 min-w-[1000px] h-full">
                                {Object.entries(columns).map(([status, config]) => (
                                    <div key={status} className="flex-1 flex flex-col bg-gray-50 rounded-xl border border-gray-200 h-full max-h-full">
                                        {/* Column Header */}
                                        <div className={`p-4 border-b border-gray-100 flex items-center justify-between bg-white rounded-t-xl`}>
                                            <div className="flex items-center gap-2">
                                                <div className={`p-2 rounded-lg ${config.color}`}>
                                                    <config.icon className="h-5 w-5" />
                                                </div>
                                                <span className="font-bold text-gray-700">{config.label}</span>
                                            </div>
                                            <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-md text-xs font-bold">
                                                {getColumnClaims(status).length}
                                            </span>
                                        </div>

                                        {/* Droppable Area (Visual only) */}
                                        <div className="flex-1 p-3 overflow-y-auto space-y-3 custom-scrollbar">
                                            {getColumnClaims(status).map((claim, idx) => (
                                                <Link to={`/dashboard/claims/${claim._id}`} key={claim._id}>
                                                    <motion.div
                                                        initial={{ opacity: 0, y: 10 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        transition={{ delay: idx * 0.1 }}
                                                        className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all cursor-pointer group mb-3"
                                                    >
                                                        <div className="flex justify-between items-start mb-2">
                                                            <span className="text-xs font-mono text-gray-400 bg-gray-50 px-1 py-0.5 rounded">
                                                                {claim.claimNumber}
                                                            </span>
                                                            <span className="text-[10px] text-gray-400">
                                                                {moment(claim.createdAt).fromNow()}
                                                            </span>
                                                        </div>
                                                        <h4 className="font-bold text-gray-900 mb-1 capitalize">{claim.typeOfLoss} Claim</h4>
                                                        <p className="text-sm text-gray-600 line-clamp-2 mb-3 leading-relaxed">
                                                            {claim.incidentDescription}
                                                        </p>

                                                        {/* Officer Approval Tag */}
                                                        {['approved', 'partially_approved', 'paid', 'closed'].includes(claim.status) && claim.assignedOfficerId && (
                                                            <div className="flex items-center gap-1.5 mb-3">
                                                                <div className="flex -space-x-1">
                                                                    <div className="h-5 w-5 rounded-full bg-green-100 border border-white flex items-center justify-center">
                                                                        <CheckCircleIcon className="h-3 w-3 text-green-600" />
                                                                    </div>
                                                                </div>
                                                                <span className="text-[10px] font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-full border border-green-100 uppercase tracking-tighter">
                                                                    Approved by {claim.assignedOfficerId.fullName}
                                                                </span>
                                                            </div>
                                                        )}

                                                        <div className="flex items-center gap-2 mt-auto pt-3 border-t border-gray-50">
                                                            {/* Claimant Info or Assignee */}
                                                            <div className="h-6 w-6 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500 flex-shrink-0">
                                                                {isCustomer ? user.fullName.charAt(0) : (claim.customerId?.fullName?.charAt(0) || <UserIcon className="h-3 w-3" />)}
                                                            </div>
                                                            {!isCustomer && (
                                                                <span className="text-xs text-gray-500 font-medium truncate">
                                                                    {claim.customerId?.fullName || "Unknown User"}
                                                                </span>
                                                            )}

                                                            <div className="text-xs text-secondary-600 font-bold ml-auto group-hover:underline">
                                                                View →
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                </Link>
                                            ))}
                                            {getColumnClaims(status).length === 0 && (
                                                <div className="h-24 border-2 border-dashed border-gray-200 rounded-xl flex items-center justify-center text-gray-400 text-sm italic">
                                                    No claims {status}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Claim ID</th>
                                        {!isCustomer && <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Claimant</th>}
                                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Type</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {claims.map(claim => (
                                        <tr key={claim._id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 text-sm font-mono text-gray-600">{claim.claimNumber}</td>
                                            {!isCustomer && (
                                                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                    {claim.customerId?.fullName || "Unknown"}
                                                </td>
                                            )}
                                            <td className="px-6 py-4 text-sm font-bold text-gray-800 capitalize">{claim.typeOfLoss}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded-full text-xs font-bold capitalize
                                                ${claim.status === 'submitted' ? 'bg-blue-100 text-blue-800' :
                                                        claim.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                            claim.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                                    {claim.status.replace("_", " ")}
                                                </span>
                                                {['approved', 'partially_approved', 'paid', 'closed'].includes(claim.status) && claim.assignedOfficerId && (
                                                    <div className="text-[10px] text-green-600 font-bold mt-1">
                                                        By: {claim.assignedOfficerId.fullName}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{moment(claim.createdAt).format("MMM D, YYYY")}</td>
                                            <td className="px-6 py-4 text-right">
                                                <Link to={`/dashboard/claims/${claim._id}`} className="text-primary-600 hover:underline font-bold text-sm">
                                                    Manage
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default ClaimsPage;
