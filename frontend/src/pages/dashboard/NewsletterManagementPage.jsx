import React, { useState, useEffect } from "react";
import api from "../../services/api";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import { toast } from "react-toastify";
import {
    EnvelopeIcon,
    UserGroupIcon,
    ArrowDownTrayIcon,
    PaperAirplaneIcon,
    MagnifyingGlassIcon,
    FunnelIcon,
    CheckCircleIcon,
    XCircleIcon
} from "@heroicons/react/24/outline";
import moment from "moment";

const NewsletterManagementPage = () => {
    const [subscribers, setSubscribers] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');
    const [showEmailModal, setShowEmailModal] = useState(false);
    const [emailData, setEmailData] = useState({ subject: '', content: '' });
    const [sending, setSending] = useState(false);

    useEffect(() => {
        fetchSubscribers();
    }, [filter, search]);

    const fetchSubscribers = async () => {
        try {
            setLoading(true);
            const res = await api.get('/newsletter/subscribers', {
                params: { status: filter, search }
            });
            setSubscribers(res.data.subscribers || []);
            setStats(res.data.stats || {});
        } catch (error) {
            toast.error("Failed to fetch subscribers");
        } finally {
            setLoading(false);
        }
    };

    const handleSendNewsletter = async (e) => {
        e.preventDefault();

        if (!emailData.subject || !emailData.content) {
            toast.error("Please fill in all fields");
            return;
        }

        try {
            setSending(true);
            const res = await api.post('/newsletter/send-email', {
                subject: emailData.subject,
                content: emailData.content,
                targetStatus: filter === 'all' ? 'active' : filter
            });

            toast.success(res.data.message);
            setShowEmailModal(false);
            setEmailData({ subject: '', content: '' });
            fetchSubscribers();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to send newsletter");
        } finally {
            setSending(false);
        }
    };

    const handleExport = async () => {
        try {
            const response = await api.get('/newsletter/export', {
                params: { status: filter },
                responseType: 'blob'
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `subscribers-${Date.now()}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();

            toast.success("Subscribers exported successfully");
        } catch (error) {
            toast.error("Failed to export subscribers");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this subscriber?")) return;

        try {
            await api.delete(`/newsletter/subscribers/${id}`);
            toast.success("Subscriber deleted");
            fetchSubscribers();
        } catch (error) {
            toast.error("Failed to delete subscriber");
        }
    };

    return (
        <div className="space-y-6 pb-12">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 font-heading">Newsletter Management</h1>
                    <p className="text-gray-500 mt-1">Manage subscribers and send email campaigns</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={handleExport}>
                        <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
                        Export CSV
                    </Button>
                    <Button onClick={() => setShowEmailModal(true)}>
                        <PaperAirplaneIcon className="h-4 w-4 mr-2" />
                        Send Newsletter
                    </Button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="p-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                            <UserGroupIcon className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Total Subscribers</p>
                            <p className="text-2xl font-bold text-gray-900">{stats.total || 0}</p>
                        </div>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-100 text-green-600 rounded-xl">
                            <CheckCircleIcon className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Active</p>
                            <p className="text-2xl font-bold text-gray-900">{stats.active || 0}</p>
                        </div>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-red-100 text-red-600 rounded-xl">
                            <XCircleIcon className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Unsubscribed</p>
                            <p className="text-2xl font-bold text-gray-900">{stats.unsubscribed || 0}</p>
                        </div>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-purple-100 text-purple-600 rounded-xl">
                            <EnvelopeIcon className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Engagement Rate</p>
                            <p className="text-2xl font-bold text-gray-900">{stats.engagementRate || 0}%</p>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Filters */}
            <Card className="p-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                        <div className="relative">
                            <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by email..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                            />
                        </div>
                    </div>
                    <div className="flex gap-2">
                        {['all', 'active', 'unsubscribed'].map(status => (
                            <button
                                key={status}
                                onClick={() => setFilter(status)}
                                className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${filter === status
                                        ? 'bg-primary-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>
            </Card>

            {/* Subscribers Table */}
            <Card>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Email</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Source</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Subscribed</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Emails Sent</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                                        Loading subscribers...
                                    </td>
                                </tr>
                            ) : subscribers.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                                        No subscribers found
                                    </td>
                                </tr>
                            ) : (
                                subscribers.map((subscriber) => (
                                    <tr key={subscriber._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <EnvelopeIcon className="h-5 w-5 text-gray-400 mr-2" />
                                                <span className="text-sm font-medium text-gray-900">{subscriber.email}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 text-xs font-bold rounded-full ${subscriber.status === 'active'
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-red-100 text-red-800'
                                                }`}>
                                                {subscriber.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 capitalize">
                                            {subscriber.source}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                            {moment(subscriber.subscribedAt).format('MMM D, YYYY')}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                            {subscriber.emailsSent || 0}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <button
                                                onClick={() => handleDelete(subscriber._id)}
                                                className="text-red-600 hover:text-red-800 font-medium"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Email Modal */}
            {showEmailModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">Send Newsletter</h2>
                            <form onSubmit={handleSendNewsletter} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Subject *
                                    </label>
                                    <input
                                        type="text"
                                        value={emailData.subject}
                                        onChange={(e) => setEmailData({ ...emailData, subject: e.target.value })}
                                        placeholder="e.g., New Insurance Products Available!"
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Email Content *
                                    </label>
                                    <textarea
                                        value={emailData.content}
                                        onChange={(e) => setEmailData({ ...emailData, content: e.target.value })}
                                        rows="10"
                                        placeholder="Write your newsletter content here..."
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                        required
                                    />
                                </div>

                                <div className="bg-blue-50 p-4 rounded-lg">
                                    <p className="text-sm text-blue-800">
                                        <strong>Recipients:</strong> {filter === 'all' ? stats.active : subscribers.length} active subscribers
                                    </p>
                                </div>

                                <div className="flex justify-end gap-3 pt-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => {
                                            setShowEmailModal(false);
                                            setEmailData({ subject: '', content: '' });
                                        }}
                                    >
                                        Cancel
                                    </Button>
                                    <Button type="submit" disabled={sending}>
                                        {sending ? "Sending..." : "Send Newsletter"}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
};

export default NewsletterManagementPage;
