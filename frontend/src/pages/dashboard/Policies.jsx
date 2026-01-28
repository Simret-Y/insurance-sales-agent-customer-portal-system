import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { Link, useSearchParams } from "react-router-dom";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import PolicyCard from "../../components/features/PolicyCard";
import { PlusIcon, DocumentTextIcon, Squares2X2Icon, TableCellsIcon, FunnelIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { toast } from "react-toastify";
import moment from "moment";

const PoliciesPage = () => {
    const { user } = useAuth();
    const [searchParams] = useSearchParams();
    const initialStatus = searchParams.get("status") || "all";

    const [policies, setPolicies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState(user.role === "customer" ? "grid" : "list");
    const [statusFilter, setStatusFilter] = useState(initialStatus);
    const [searchTerm, setSearchTerm] = useState("");

    const isCustomer = user.role === "customer";
    const isAdmin = user.role === "admin";
    const isAgent = user.role === "agent";

    useEffect(() => {
        const fetchPolicies = async () => {
            try {
                // Use /policies/search for all roles since it works
                const endpoint = "/policies/search";
                const response = await api.get(endpoint);
                console.log('[Policies] Full API Response:', response);
                console.log('[Policies] Response data:', response.data);
                console.log('[Policies] Policies array:', response.data.policies);

                // Defensive: ensure we always set an array
                const policiesData = response.data.policies || response.data.data || [];
                console.log('[Policies] Setting policies:', policiesData);
                setPolicies(Array.isArray(policiesData) ? policiesData : []);
            } catch (error) {
                console.error('[Policies] Error fetching:', error);
                console.error('[Policies] Error response:', error.response);
                setPolicies([]);
            } finally {
                setLoading(false);
            }
        };
        fetchPolicies();
    }, [user.role, isCustomer, isAgent, isAdmin]); // Fixed dependency Warning

    if (loading) return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3, 4].map(i => <div key={i} className="h-64 bg-gray-200 rounded-2xl"></div>)}
        </div>
    );

    // Defensive: ensure policies is an array
    const policiesArray = Array.isArray(policies) ? policies : [];

    const filteredPolicies = policiesArray.filter(p => {
        // Search filter
        const searchStr = searchTerm.toLowerCase();
        const matchesSearch =
            p.policyNumber?.toLowerCase().includes(searchStr) ||
            p.productName?.toLowerCase().includes(searchStr) ||
            (p.holderName && p.holderName.toLowerCase().includes(searchStr)) ||
            (p.lineOfBusiness && p.lineOfBusiness.toLowerCase().includes(searchStr));

        // Status tab filter
        const matchesStatus =
            statusFilter === "all" ||
            (statusFilter.includes(",")
                ? statusFilter.toLowerCase().split(",").includes(p.status?.toLowerCase())
                : p.status?.toLowerCase() === statusFilter.toLowerCase());

        return matchesSearch && matchesStatus;
    });

    return (
        <div className="space-y-8 font-sans pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 font-heading">
                        {isCustomer ? "Insurance Portfolio" : isAdmin ? "Policy Registry" : "Client Policies"}
                    </h1>
                    <p className="text-gray-500 mt-1">
                        {isCustomer
                            ? "View and manage your active and pending coverages."
                            : isAdmin
                                ? "Overview of all policies in the system."
                                : "policies sold and managed by you."}
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    {/* View Toggles */}
                    <div className="bg-white p-1 rounded-lg border border-gray-200 flex shadow-sm">
                        <button
                            onClick={() => setViewMode("grid")}
                            className={`p-2 rounded-md transition-all ${viewMode === "grid" ? "bg-primary-50 text-primary-600 shadow-inner" : "text-gray-400 hover:text-gray-600"}`}
                            title="Grid View"
                        >
                            <Squares2X2Icon className="h-5 w-5" />
                        </button>
                        <button
                            onClick={() => setViewMode("list")}
                            className={`p-2 rounded-md transition-all ${viewMode === "list" ? "bg-primary-50 text-primary-600 shadow-inner" : "text-gray-400 hover:text-gray-600"}`}
                            title="List View"
                        >
                            <TableCellsIcon className="h-5 w-5" />
                        </button>
                    </div>

                    {isCustomer && (
                        <Link to="/dashboard/policies/new">
                            <Button className="shadow-lg shadow-primary-600/30">
                                <PlusIcon className="h-5 w-5 mr-2" />
                                Buy Policy
                            </Button>
                        </Link>
                    )}
                </div>
            </div>

            {/* Common Search Bar */}
            <div className="bg-white p-2 rounded-2xl shadow-sm border border-gray-200 flex gap-4 max-w-2xl transition-all focus-within:ring-2 focus-within:ring-primary-500/20 focus-within:border-primary-500">
                <div className="pl-3 flex items-center">
                    <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                    type="text"
                    placeholder="Search by policy number, product, or status..."
                    className="flex-1 py-3 outline-none text-gray-700 placeholder-gray-400 bg-transparent"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Filter Tabs - Prominent for Customer */}
            <div className="flex flex-col gap-4">
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest pl-1">Filter by Status</h3>
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {[
                        { label: "All Policies", value: "all" },
                        { label: "Active", value: "active" },
                        { label: "Pending Reviews", value: "under_review" },
                        { label: "Pending Payment", value: "pending_payment" },
                        { label: "Quoted/Draft", value: "quoted" },
                        { label: "Expired", value: "expired" },
                        { label: "Cancelled", value: "cancelled" }
                    ].map(tab => (
                        <button
                            key={tab.value}
                            onClick={() => setStatusFilter(tab.value)}
                            className={`px-5 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all border ${statusFilter === tab.value
                                ? "bg-primary-600 text-white border-primary-600 shadow-md shadow-primary-600/30"
                                : "bg-white text-gray-600 hover:bg-gray-50 border-gray-200"
                                }`}
                        >
                            {tab.label}
                            {statusFilter === tab.value && (
                                <span className="ml-2 bg-white/20 px-2 py-0.5 rounded-full text-xs">
                                    {filteredPolicies.length}
                                </span>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content */}
            {policies.length === 0 ? (
                isCustomer ? (
                    <Card className="p-16 text-center text-gray-500 border-2 border-dashed border-gray-200 bg-gray-50">
                        <DocumentTextIcon className="h-20 w-20 mx-auto mb-6 text-gray-300" />
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Wallet Empty</h3>
                        <p className="text-lg mb-8 max-w-md mx-auto">You don't have any active policies yet. Get covered in minutes with our smart quote tool.</p>
                        <Link to="/dashboard/policies/new">
                            <Button size="lg">Purchase Policy</Button>
                        </Link>
                    </Card>
                ) : (
                    <div className="text-center py-20 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
                        <DocumentTextIcon className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                        <h3 className="text-lg font-bold text-gray-900">No Policies Found</h3>
                        <p className="text-gray-500">There are no policies matching your criteria.</p>
                    </div>
                )
            ) : (
                <>
                    {viewMode === "grid" ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {filteredPolicies.map(policy => (
                                <PolicyCard key={policy._id} policy={policy} />
                            ))}
                            {/* Add New Placeholder Card - Customer Only */}
                            {isCustomer && (
                                <Link to="/dashboard/policies/new" className="h-64 border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center text-gray-400 hover:border-primary-500 hover:text-primary-600 hover:bg-primary-50 transition-all cursor-pointer group">
                                    <div className="bg-white p-4 rounded-full shadow-sm mb-4 group-hover:scale-110 transition-transform">
                                        <PlusIcon className="h-8 w-8" />
                                    </div>
                                    <span className="font-bold">Add Another Policy</span>
                                </Link>
                            )}
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Policy Info</th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Client (Holder)</th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">LOB</th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Premium</th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Expiry</th>
                                            <th className="px-6 py-4 relative"><span className="sr-only">Actions</span></th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {filteredPolicies.map((policy) => (
                                            <tr key={policy._id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex flex-col">
                                                        <span className="font-bold text-gray-900">{policy.productName}</span>
                                                        <span className="text-xs text-gray-500 font-mono">{policy.policyNumber}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">{policy.holderName || "N/A"}</div>
                                                    <div className="text-xs text-gray-500">{policy.holderEmail || "-"}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap capitalize text-sm text-gray-600">{policy.lineOfBusiness}</td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-bold rounded-full uppercase tracking-wide
                                                ${policy.status === 'active' ? 'bg-green-100 text-green-800' :
                                                            policy.status === 'pending_payment' ? 'bg-yellow-100 text-yellow-800 animate-pulse' :
                                                                policy.status === 'quoted' ? 'bg-blue-100 text-blue-800' :
                                                                    policy.status === 'under_review' ? 'bg-indigo-100 text-indigo-800' :
                                                                        policy.status === 'draft' ? 'bg-gray-100 text-gray-800' : 'bg-red-100 text-red-800'}`}>
                                                        {policy.status?.replace("_", " ")}
                                                    </span>
                                                    {policy.status === 'active' && policy.paymentReceipt?.verifiedBy && (
                                                        <div className="text-[9px] text-gray-400 mt-1 font-bold">
                                                            BY: {policy.paymentReceipt.verifiedBy.fullName}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">ETB {policy.premiumBreakdown?.totalPayable?.toLocaleString()}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{moment(policy.expiryDate).format("MMM D, YYYY")}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <Link to={`/dashboard/policies/${policy._id}`} className="text-primary-600 hover:text-primary-900 font-bold hover:underline">
                                                        Manage
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default PoliciesPage;
