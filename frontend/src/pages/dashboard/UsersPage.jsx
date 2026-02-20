import React, { useState, useEffect } from "react";
import api from "../../services/api";
import Card from "../../components/common/Card";
import { UserIcon, MagnifyingGlassIcon, EyeIcon, PencilIcon, NoSymbolIcon, CheckCircleIcon, ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import moment from "moment";
import Button from "../../components/common/Button";

const UsersPage = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedUser, setSelectedUser] = useState(null);
    const [editMode, setEditMode] = useState(false);
    const [formData, setFormData] = useState({ fullName: "", role: "", phone: "" });
    const [updating, setUpdating] = useState(false);
    const [page, setPage] = useState(1);
    const [selectedRole, setSelectedRole] = useState("all");
    const [pagination, setPagination] = useState({ totalPages: 1, totalRecords: 0 });

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const res = await api.get("/admin/users/search", {
                params: {
                    q: searchTerm,
                    role: selectedRole === "all" ? undefined : selectedRole,
                    page: page,
                    limit: 15
                }
            });
            setUsers(res.data.users || []);
            setPagination(res.data.pagination || { totalPages: 1, totalRecords: 0 });
        } catch (error) {
            console.error("Failed to fetch users", error);
            toast.error("Failed to load users");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchUsers();
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm, page, selectedRole]);

    const handleEditClick = (user) => {
        setSelectedUser(user);
        setFormData({
            fullName: user.fullName || "",
            role: user.role || "customer",
            phone: user.phone || ""
        });
        setEditMode(true);
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            setUpdating(true);
            await api.patch(`/admin/users/${selectedUser._id}`, formData);
            toast.success("User updated successfully");
            setEditMode(false);
            fetchUsers();
        } catch (error) {
            toast.error("Failed to update user");
        } finally {
            setUpdating(false);
        }
    };

    const handleToggleStatus = async (user) => {
        const action = user.isActive === false ? "activate" : "suspend";
        if (!window.confirm(`Are you sure you want to ${action} this user?`)) return;

        try {
            await api.patch(`/admin/users/${user._id}/suspend`);
            toast.success(`User ${action}ed successfully`);
            fetchUsers();
        } catch (error) {
            toast.error(`Failed to ${action} user`);
        }
    };



    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
                <div className="relative">
                    <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-2.5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search users..."
                        className="pl-10 rounded-lg border-gray-300 focus:ring-primary-500 focus:border-primary-500"
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setPage(1);
                        }}
                    />
                </div>
            </div>

            <div className="flex flex-wrap gap-2 pb-2 overflow-x-auto no-scrollbar">
                {["all", "customer", "agent", "underwriter", "claim_officer", "finance_manager", "admin"].map((role) => (
                    <button
                        key={role}
                        onClick={() => {
                            setSelectedRole(role);
                            setPage(1);
                        }}
                        className={`px-4 py-2 rounded-full text-sm font-bold transition-all border-2 capitalize whitespace-nowrap
                            ${selectedRole === role
                                ? 'bg-primary-600 border-primary-600 text-white shadow-md'
                                : 'bg-white border-gray-200 text-gray-500 hover:border-primary-400 hover:text-primary-600'}`}
                    >
                        {role === 'all' ? 'All Users' : role.replace('_', ' ')}
                    </button>
                ))}
            </div>

            <Card className="p-0 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {users.map((user) => (
                                <tr key={user._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold border border-primary-200 shadow-sm">
                                                {(user.fullName || "U").charAt(0)}
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-semibold text-gray-900">{user.fullName}</div>
                                                <div className="text-sm text-gray-500">{user.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-bold rounded-full capitalize
                                            ${user.role === 'admin' ? 'bg-indigo-100 text-indigo-700' :
                                                user.role === 'finance_manager' ? 'bg-amber-100 text-amber-700' :
                                                    user.role === 'underwriter' ? 'bg-blue-100 text-blue-700' :
                                                        user.role === 'claim_officer' ? 'bg-orange-100 text-orange-700' :
                                                            user.role === 'agent' ? 'bg-cyan-100 text-cyan-700' : 'bg-green-100 text-green-700'}`}>
                                            {user.role?.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-bold rounded-full capitalize
                                            ${user.isActive !== false ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                            {user.isActive !== false ? 'Active' : 'Suspended'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">
                                        {user.phone || "N/A"}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {moment(user.createdAt).format("MMM D, YYYY")}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <div className="flex justify-end gap-2">
                                            <Link to={`/dashboard/users/${user._id}`} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="View Details">
                                                <EyeIcon className="h-5 w-5" />
                                            </Link>
                                            <button
                                                onClick={() => handleEditClick(user)}
                                                className="p-1.5 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                                title="Edit User"
                                            >
                                                <PencilIcon className="h-5 w-5" />
                                            </button>
                                            <button
                                                onClick={() => handleToggleStatus(user)}
                                                className={`p-1.5 rounded-lg transition-colors ${user.isActive !== false ? 'text-red-600 hover:bg-red-50' : 'text-green-600 hover:bg-green-50'}`}
                                                title={user.isActive !== false ? "Suspend User" : "Activate User"}
                                            >
                                                {user.isActive !== false ? <NoSymbolIcon className="h-5 w-5" /> : <CheckCircleIcon className="h-5 w-5" />}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {users.length === 0 && !loading && (
                    <div className="p-12 text-center text-gray-500 italic bg-gray-50">No users match your search criteria.</div>
                )}

                {/* Pagination Controls */}
                <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                    <div className="flex-1 flex justify-between sm:hidden">
                        <Button
                            onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                            disabled={page === 1}
                            variant="outline"
                        >
                            Previous
                        </Button>
                        <Button
                            onClick={() => setPage(prev => Math.min(prev + 1, pagination.totalPages))}
                            disabled={page === pagination.totalPages}
                            variant="outline"
                        >
                            Next
                        </Button>
                    </div>
                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                        <div>
                            <p className="text-sm text-gray-700">
                                Showing <span className="font-medium">{(page - 1) * 15 + 1}</span> to <span className="font-medium">{Math.min(page * 15, pagination.totalRecords)}</span> of{' '}
                                <span className="font-medium">{pagination.totalRecords}</span> results
                            </p>
                        </div>
                        <div>
                            <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                                <button
                                    onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                                    disabled={page === 1}
                                    className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 ${page === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <span className="sr-only">Previous</span>
                                    <ChevronLeftIcon className="h-5 w-5" aria-hidden="true" />
                                </button>
                                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
                                    <button
                                        key={p}
                                        onClick={() => setPage(p)}
                                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${page === p
                                            ? 'z-10 bg-primary-50 border-primary-500 text-primary-600'
                                            : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                                            }`}
                                    >
                                        {p}
                                    </button>
                                ))}
                                <button
                                    onClick={() => setPage(prev => Math.min(prev + 1, pagination.totalPages))}
                                    disabled={page === pagination.totalPages}
                                    className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 ${page === pagination.totalPages ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <span className="sr-only">Next</span>
                                    <ChevronRightIcon className="h-5 w-5" aria-hidden="true" />
                                </button>
                            </nav>
                        </div>
                    </div>
                </div>
            </Card>

            {/* Edit Modal */}
            {editMode && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
                    >
                        <div className="bg-primary-600 p-6 text-white">
                            <h3 className="text-xl font-bold">Edit User Details</h3>
                            <p className="text-primary-100 text-sm mt-1">Update profile information for {selectedUser?.email}</p>
                        </div>
                        <form onSubmit={handleUpdate} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none"
                                    value={formData.fullName}
                                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Role</label>
                                <select
                                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none"
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                >
                                    <option value="customer">Customer</option>
                                    <option value="agent">Agent</option>
                                    <option value="underwriter">Underwriter</option>
                                    <option value="claim_officer">Claim Officer</option>
                                    <option value="finance_manager">Finance Manager</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Phone Number</label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                />
                            </div>
                            <div className="flex justify-end gap-3 pt-4 uppercase font-black text-xs tracking-widest">
                                <button
                                    type="button"
                                    onClick={() => setEditMode(false)}
                                    className="px-4 py-2 text-gray-500 hover:text-gray-700 transition-colors"
                                >
                                    Cancel
                                </button>
                                <Button type="submit" disabled={updating}>
                                    {updating ? "Saving..." : "Save Changes"}
                                </Button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default UsersPage;
