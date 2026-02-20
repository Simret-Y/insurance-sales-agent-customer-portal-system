import React, { useState, useEffect } from "react";
import api from "../../services/api";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { UserCircleIcon, PhoneIcon, PaperAirplaneIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import ChatModal from "../../components/features/ChatModal";

const ClientsPage = () => {
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedClient, setSelectedClient] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [chatModalOpen, setChatModalOpen] = useState(false);
    const [notification, setNotification] = useState({ title: "", message: "", type: "info" });
    const [sending, setSending] = useState(false);

    useEffect(() => {
        const fetchClients = async () => {
            try {
                const res = await api.get("/agents/clients");
                setClients(res.data.clients);
            } catch (error) {
                console.error("Fetch clients error", error);
            } finally {
                setLoading(false);
            }
        };
        fetchClients();
    }, []);

    const handleSendNotification = async (e) => {
        e.preventDefault();
        setSending(true);
        try {
            await api.post("/notifications/send", {
                userId: selectedClient._id,
                ...notification
            });
            toast.success("Notification sent successfully!");
            setShowModal(false);
            setNotification({ title: "", message: "", type: "info" });
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to send notification");
        } finally {
            setSending(false);
        }
    };

    if (loading) return <div>Loading Clients...</div>;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">My Clients</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {clients.map(client => (
                    <Card key={client._id} className="p-4 flex items-center gap-4 hover:shadow-md transition-shadow">
                        <Link to={`/dashboard/users/${client._id}`} className="h-12 w-12 bg-gray-100 rounded-full flex items-center justify-center overflow-hidden border border-gray-200 hover:ring-2 hover:ring-primary-500 transition-all shrink-0">
                            {client.profilePicture?.url ? (
                                <img src={`${process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000'}${client.profilePicture.url}`} alt={client.fullName} className="h-full w-full object-cover" />
                            ) : (
                                <span className="text-primary-600 font-bold">{client.fullName?.charAt(0)}</span>
                            )}
                        </Link>
                        <div className="flex-1 min-w-0">
                            <Link to={`/dashboard/users/${client._id}`} className="block group">
                                <h3 className="font-bold text-lg text-gray-900 group-hover:text-primary-600 transition-colors truncate">{client.fullName}</h3>
                            </Link>
                            <div className="flex items-center text-sm text-gray-500 gap-4 truncate">
                                <span className="truncate">{client.email}</span>
                                <span className="flex items-center gap-1 shrink-0">
                                    <PhoneIcon className="h-3 w-3" /> {client.phone}
                                </span>
                            </div>
                            <div className="mt-2 flex gap-2">
                                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold">
                                    {client.policyCount || 0} Policies
                                </span>
                                {client.status === 'prospect' && (
                                    <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-bold">
                                        Prospect
                                    </span>
                                )}
                            </div>
                        </div>
                        <div className="flex flex-col gap-2">
                            <button
                                onClick={() => {
                                    setSelectedClient(client);
                                    setChatModalOpen(true);
                                }}
                                className="text-primary-600 text-sm font-bold hover:underline flex items-center gap-1"
                            >
                                <PaperAirplaneIcon className="h-4 w-4" /> Message
                            </button>
                            <Link
                                to={`/dashboard/users/${client._id}`}
                                className="text-gray-600 text-sm font-bold hover:underline text-right"
                            >
                                Profile
                            </Link>
                        </div>
                    </Card>
                ))}
            </div>

            {clients.length === 0 && (
                <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed">
                    <UserCircleIcon className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-500">You don't have any clients yet.</p>
                </div>
            )}

            {/* Notification Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
                        >
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                                <h2 className="text-xl font-bold text-gray-900">Send Notification</h2>
                                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                                    <XMarkIcon className="h-6 w-6" />
                                </button>
                            </div>
                            <form onSubmit={handleSendNotification} className="p-6 space-y-4">
                                <div className="text-sm text-gray-500">
                                    To: <span className="font-bold text-gray-900">{selectedClient?.fullName}</span>
                                </div>
                                <Input
                                    label="Subject"
                                    required
                                    value={notification.title}
                                    onChange={(e) => setNotification({ ...notification, title: e.target.value })}
                                    placeholder="e.g. Policy Renewal Reminder"
                                />
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                                    <textarea
                                        required
                                        rows={4}
                                        value={notification.message}
                                        onChange={(e) => setNotification({ ...notification, message: e.target.value })}
                                        className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-3 border"
                                        placeholder="Type your message here..."
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                                    <select
                                        value={notification.type}
                                        onChange={(e) => setNotification({ ...notification, type: e.target.value })}
                                        className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-3 border"
                                    >
                                        <option value="info">Information</option>
                                        <option value="success">Success</option>
                                        <option value="warning">Warning</option>
                                        <option value="error">Critical/Error</option>
                                    </select>
                                </div>
                                <div className="pt-4 flex gap-3">
                                    <Button
                                        variant="secondary"
                                        type="button"
                                        className="flex-1"
                                        onClick={() => setShowModal(false)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        variant="primary"
                                        type="submit"
                                        className="flex-1"
                                        isLoading={sending}
                                    >
                                        Send Message
                                    </Button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <ChatModal
                isOpen={chatModalOpen}
                onClose={() => setChatModalOpen(false)}
                entityId={selectedClient?._id}
                entityModel="User"
                title={`Chat with ${selectedClient?.fullName}`}
            />
        </div>
    );
};

export default ClientsPage;
