import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api, { BASE_URL } from "../../services/api";
import clsx from "clsx";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import { useAuth } from "../../context/AuthContext";
import {
    UserCircleIcon,
    DocumentTextIcon,
    ClipboardDocumentCheckIcon,
    EnvelopeIcon,
    PhoneIcon,
    MapPinIcon,
    ShieldCheckIcon,
    ArrowLeftIcon,
    ClockIcon,
    CameraIcon,
    ArrowUpTrayIcon
} from "@heroicons/react/24/outline";
import { toast } from "react-toastify";
import moment from "moment";

const UserDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user: authUser } = useAuth();
    const fileInputRef = useRef(null);
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [auditLogs, setAuditLogs] = useState([]);
    const [loadingLogs, setLoadingLogs] = useState(false);
    const [suspending, setSuspending] = useState(false);
    const [uploading, setUploading] = useState(false);

    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({ fullName: "", phone: "" });
    const [isSaving, setIsSaving] = useState(false);

    const fetchUser = async () => {
        try {
            setLoading(true);
            const res = await api.get(`/users/${id}`);
            setData(res.data);
            setEditForm({
                fullName: res.data.user.fullName,
                phone: res.data.user.phone || ""
            });
            fetchAuditLogs();
        } catch (error) {
            console.error("Failed to load user:", error);
            toast.error(error.response?.data?.message || "Failed to load profile details");
            // Don't redirect, just show error state
        } finally {
            setLoading(false);
        }
    };

    const fetchAuditLogs = async () => {
        try {
            setLoadingLogs(true);
            const res = await api.get(`/users/${id}/audit-logs`);
            setAuditLogs(res.data.logs || []);
        } catch (error) {
            console.error("Failed to fetch logs", error);
        } finally {
            setLoadingLogs(false);
        }
    };

    useEffect(() => {
        fetchUser();
    }, [id, navigate]);

    const handleToggleSuspend = async () => {
        const action = user.isActive === false ? "activate" : "suspend";
        if (!window.confirm(`Are you sure you want to ${action} this account?`)) return;

        try {
            setSuspending(true);
            const res = await api.patch(`/admin/users/${id}/suspend`);
            toast.success(res.data.message);
            fetchUser(); // Refresh data
        } catch (error) {
            toast.error(`Failed to ${action} user`);
        } finally {
            setSuspending(false);
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > 2 * 1024 * 1024) {
            toast.error("Image size must be less than 2MB");
            return;
        }

        const formData = new FormData();
        formData.append("profileImage", file);

        try {
            setUploading(true);
            const res = await api.put(`/users/${id}/upload`, formData);
            if (res.data.success) {
                toast.success("Profile picture updated successfully");
                fetchUser();
            }
        } catch (error) {
            console.error("Upload error", error);
            toast.error(error.response?.data?.message || "Failed to upload image");
        } finally {
            setUploading(false);
        }
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await api.put(`/users/${id}`, editForm);
            toast.success("Client profile updated successfully");
            setIsEditing(false);
            fetchUser();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to update profile");
        } finally {
            setIsSaving(false);
        }
    };

    if (loading) return <div className="p-8 text-center animate-pulse">Loading profile details...</div>;
    if (!data) return <div className="p-8 text-center">Profile not found.</div>;

    const user = data.user;
    const policies = user?.relatedData?.policies || [];
    const claims = user?.relatedData?.claims || [];
    const isAgentOwner = authUser?.role === 'agent';

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-12">
            {/* Header */}
            <div className="flex items-center justify-between">
                <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-gray-900 font-medium">
                    <ArrowLeftIcon className="h-4 w-4 mr-2" />
                    Back to {isAgentOwner ? 'Clients' : 'Users'}
                </button>
                <div className="flex gap-3">
                    <Button
                        variant="primary"
                        size="sm"
                        onClick={() => setIsEditing(!isEditing)}
                    >
                        {isEditing ? "Cancel Editing" : "Manage Profile"}
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            const auditSection = document.getElementById('audit-logs-section');
                            auditSection?.scrollIntoView({ behavior: 'smooth' });
                        }}
                    >
                        <ClockIcon className="h-4 w-4 mr-2" />
                        View History
                    </Button>
                    <Button
                        variant={user.isActive === false ? "success" : "danger"}
                        size="sm"
                        disabled={suspending}
                        onClick={handleToggleSuspend}
                    >
                        {suspending ? "Processing..." : (user.isActive === false ? "Activate User" : "Suspend User")}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left: User Info Card */}
                <Card className="lg:col-span-1 p-0 overflow-hidden border-t-4 border-primary-500">
                    <div className="bg-slate-50 p-8 text-center">
                        <div className="relative group mx-auto mb-4 w-28 h-28">
                            <div className="h-full w-full bg-primary-50 text-primary-600 rounded-full flex items-center justify-center border-4 border-white shadow-lg overflow-hidden relative">
                                {uploading && (
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center z-10">
                                        <div className="animate-spin h-6 w-6 border-2 border-white border-t-transparent rounded-full"></div>
                                    </div>
                                )}
                                {user.profilePicture?.url ? (
                                    <img src={`${BASE_URL}${user.profilePicture.url}`} alt={user.fullName} className="h-full w-full object-cover" />
                                ) : (
                                    <UserCircleIcon className="h-20 w-20 text-primary-200" />
                                )}
                            </div>
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute bottom-0 right-0 p-2 bg-primary-600 text-white rounded-full shadow-lg hover:bg-primary-700 transition-all border-2 border-white"
                                title="Upload Photo"
                            >
                                <CameraIcon className="h-4 w-4" />
                            </button>
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept="image/*"
                                onChange={handleImageUpload}
                            />
                        </div>

                        {isEditing ? (
                            <form onSubmit={handleUpdateProfile} className="space-y-4 text-left mt-6">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Full Name</label>
                                    <input
                                        className="w-full p-2 border rounded-lg text-sm bg-white"
                                        value={editForm.fullName}
                                        onChange={e => setEditForm({ ...editForm, fullName: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Phone Number</label>
                                    <input
                                        className="w-full p-2 border rounded-lg text-sm bg-white"
                                        value={editForm.phone}
                                        onChange={e => setEditForm({ ...editForm, phone: e.target.value })}
                                    />
                                </div>
                                <Button type="submit" isLoading={isSaving} className="w-full">Save Changes</Button>
                            </form>
                        ) : (
                            <>
                                <h2 className="text-2xl font-bold text-gray-900">{user.fullName}</h2>
                                <span className={clsx(
                                    "px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mt-3 inline-block border shadow-sm",
                                    user.role === 'admin' ? 'bg-primary-700 text-white border-primary-800' :
                                        user.role === 'finance_manager' ? 'bg-accent-600 text-white border-accent-700' :
                                            user.role === 'underwriter' ? 'bg-primary-600 text-white border-primary-700' :
                                                user.role === 'claim_officer' ? 'bg-accent-500 text-white border-accent-600' :
                                                    user.role === 'agent' ? 'bg-primary-500 text-white border-primary-600' : 'bg-secondary-600 text-white border-secondary-700'
                                )}>
                                    {user.role?.replace('_', ' ')}
                                </span>
                            </>
                        )}
                    </div>

                    {!isEditing && (
                        <div className="p-6 space-y-4">
                            <div className="flex items-center gap-3 text-sm">
                                <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                                <span className="text-gray-600 font-medium">{user.email}</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <PhoneIcon className="h-5 w-5 text-gray-400" />
                                <span className="text-gray-600">{user.phone || "Not provided"}</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <MapPinIcon className="h-5 w-5 text-gray-400" />
                                <span className="text-gray-600">
                                    {user.address?.city || user.address?.street ? `${user.address.street || ''} ${user.address.city || ''}` : "No address set"}
                                </span>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <ShieldCheckIcon className="h-5 w-5 text-gray-400" />
                                <span className={user.isActive ? "text-green-600 font-bold" : "text-red-600 font-bold"}>
                                    {user.isActive ? "Active Account" : "Inactive"}
                                </span>
                            </div>

                            <div className="pt-4 border-t border-gray-100">
                                <p className="text-[10px] uppercase font-bold text-gray-400 tracking-widest mb-2">Member Since</p>
                                <p className="text-sm font-medium text-gray-700">{moment(user.createdAt).format("MMMM DD, YYYY")}</p>
                            </div>
                        </div>
                    )}
                </Card>

                {/* Right: History Tabs */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Policies Section */}
                    <Card title="Insured Policies">
                        <div className="divide-y divide-gray-100">
                            {policies.length === 0 ? (
                                <p className="p-6 text-center text-gray-500 text-sm">No policies found for this user.</p>
                            ) : (
                                policies.map(p => (
                                    <div key={p._id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => navigate(`/dashboard/policies/${p._id}`)}>
                                        <div className="flex items-center gap-4">
                                            <div className="p-2 bg-primary-50 text-primary-600 rounded">
                                                <DocumentTextIcon className="h-6 w-6" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900">{p.policyNumber}</p>
                                                <p className="text-xs text-gray-500 uppercase tracking-tight font-black">{p.productName || p.lineOfBusiness}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <span className={`px-2 py-1 rounded text-[10px] font-black uppercase ${p.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                {p.status}
                                            </span>
                                            <p className="text-xs text-gray-400 mt-1">Exp: {moment(p.endDate).format("MMM D, YYYY")}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </Card>

                    {/* Claims Section */}
                    <Card title="Claims History">
                        <div className="divide-y divide-gray-100">
                            {claims.length === 0 ? (
                                <p className="p-6 text-center text-gray-500 text-sm">No claims submitted yet.</p>
                            ) : (
                                claims.map(c => (
                                    <div key={c._id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => navigate(`/dashboard/claims/${c._id}`)}>
                                        <div className="flex items-center gap-4">
                                            <div className="p-2 bg-accent-50 text-accent-600 rounded">
                                                <ClipboardDocumentCheckIcon className="h-6 w-6" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900">{c.claimNumber}</p>
                                                <p className="text-xs text-gray-500">{moment(c.incidentDate).format("MMM D, YYYY")}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <span className={`px-2 py-1 rounded text-[10px] font-black uppercase ${c.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                {c.status}
                                            </span>
                                            <p className="text-sm font-bold text-gray-900 mt-1">ETB {c.estimatedLoss?.toLocaleString()}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </Card>

                    {/* Audit Logs Section */}
                    <Card id="audit-logs-section" title="Account Activity Log">
                        <div className="overflow-hidden bg-white">
                            <ul className="divide-y divide-gray-100">
                                {loadingLogs ? (
                                    <li className="p-8 text-center text-gray-400 italic">Fetching activity logs...</li>
                                ) : auditLogs.length === 0 ? (
                                    <li className="p-8 text-center text-gray-500 italic">No activity recorded for this user yet.</li>
                                ) : (
                                    auditLogs.map((log) => (
                                        <li key={log._id} className="p-4 hover:bg-slate-50 transition-colors">
                                            <div className="flex items-center space-x-4">
                                                <div className={`p-2 rounded-full ${log.action === 'LOGIN' ? 'bg-primary-50 text-primary-600' :
                                                    log.action.includes('SUSPEND') ? 'bg-red-100 text-red-600' :
                                                        'bg-gray-100 text-gray-600'
                                                    }`}>
                                                    <ClockIcon className="h-5 w-5" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-bold text-gray-900 flex justify-between">
                                                        <span>{log.action}</span>
                                                        <span className="font-normal text-xs text-gray-400">{moment(log.timestamp).fromNow()}</span>
                                                    </p>
                                                    <p className="text-xs text-gray-500 truncate">
                                                        {log.details ? JSON.stringify(log.details) : 'No extra details'}
                                                    </p>
                                                    <div className="mt-1 flex items-center text-[10px] text-gray-400 space-x-2">
                                                        <span>IP: {log.ipAddress || 'Unknown'}</span>
                                                        <span>•</span>
                                                        <span className={`font-black uppercase ${log.status === 'success' ? 'text-green-500' : 'text-red-500'}`}>
                                                            {log.status}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </li>
                                    ))
                                )}
                            </ul>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default UserDetailPage;
