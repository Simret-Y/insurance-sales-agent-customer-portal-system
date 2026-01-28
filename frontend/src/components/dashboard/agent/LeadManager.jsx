import React, { useState, useEffect } from 'react';
import api from '../../../services/api';
import Card from '../../common/Card';
import Button from '../../common/Button';
import {
    UserPlusIcon,
    FunnelIcon,
    PhoneIcon,
    EnvelopeIcon,
    EllipsisVerticalIcon,
    PlusIcon,
    XMarkIcon,
    PencilIcon,
    TrashIcon
} from '@heroicons/react/24/outline';
import LoadingSpinner from '../../ui/LoadingSpinner';
import { toast } from 'react-toastify';

const LeadManager = () => {
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newLead, setNewLead] = useState({ fullName: '', email: '', phoneNumber: '', source: 'manual' });
    const [selectedLead, setSelectedLead] = useState(null);
    const [isEditMode, setIsEditMode] = useState(false);

    const fetchLeads = async () => {
        try {
            setLoading(true);
            const res = await api.get('/leads');
            setLeads(res.data.leads || []);
        } catch (err) {
            console.error("Failed to fetch leads", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeads();
    }, []);

    const handleAddLead = async (e) => {
        e.preventDefault();
        try {
            await api.post('/leads', newLead);
            toast.success("Lead added successfully!");
            setIsModalOpen(false);
            setNewLead({ fullName: '', email: '', phoneNumber: '', source: 'manual' });
            fetchLeads();
        } catch (err) {
            const errorMsg = err.response?.data?.message || err.message || "Failed to add lead";
            toast.error(errorMsg);
            console.error("Lead submission error:", err.response?.data);
        }
    };

    const handleUpdateLead = async (e) => {
        e.preventDefault();
        try {
            await api.patch(`/leads/${selectedLead._id}`, selectedLead);
            toast.success("Lead updated successfully!");
            setIsEditMode(false);
            fetchLeads();
        } catch (err) {
            toast.error("Failed to update lead");
        }
    };

    const updateStatus = async (id, status) => {
        try {
            await api.patch(`/leads/${id}/status`, { status });
            toast.success(`Status updated to ${status}`);
            setLeads(leads.map(l => l._id === id ? { ...l, status } : l));
        } catch (err) {
            toast.error("Failed to update status");
        }
    };

    const handleDeleteLead = async (e, id) => {
        e.stopPropagation();
        if (!window.confirm("Are you sure you want to delete this lead?")) return;
        try {
            await api.delete(`/leads/${id}`);
            toast.success("Lead deleted successfully");
            setLeads(leads.filter(l => l._id !== id));
        } catch (err) {
            toast.error("Failed to delete lead");
        }
    };

    const seedSampleLeads = async () => {
        const samples = [
            { fullName: 'Dawit Abebe', email: 'dawit@example.com', phoneNumber: '+251 911 223344', status: 'new' },
            { fullName: 'Selam Gebre', email: 'selam@example.com', phoneNumber: '+251 922 334455', status: 'contacted' },
            { fullName: 'Kebede Molla', email: 'kebede@example.com', phoneNumber: '+251 933 445566', status: 'proposal_sent' }
        ];
        try {
            for (const s of samples) {
                await api.post('/leads', s);
            }
            toast.success("Sample leads generated!");
            fetchLeads();
        } catch (err) {
            toast.error("Failed to seed leads");
        }
    }

    if (loading) return <LoadingSpinner message="Fetching your leads..." />;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <FunnelIcon className="h-8 w-8 text-blue-600" />
                    <h2 className="text-2xl font-bold text-gray-900">Sales Pipeline</h2>
                </div>
                <div className="flex gap-3">
                    {leads.length === 0 && (
                        <Button variant="outline" onClick={seedSampleLeads}>Seed Samples</Button>
                    )}
                    <Button onClick={() => setIsModalOpen(true)}>
                        <PlusIcon className="h-5 w-5 mr-2" />
                        Add Manual Lead
                    </Button>
                </div>
            </div>

            {/* Addition Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <Card className="max-w-md w-full p-8 space-y-6 animate-in zoom-in-95 duration-200">
                        <h3 className="text-xl font-bold">Add New Prospect</h3>
                        <form onSubmit={handleAddLead} className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
                                <input
                                    className="w-full border rounded-xl p-3"
                                    required
                                    value={newLead.fullName}
                                    onChange={e => setNewLead({ ...newLead, fullName: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Email</label>
                                <input
                                    type="email"
                                    className="w-full border rounded-xl p-3"
                                    required
                                    value={newLead.email}
                                    onChange={e => setNewLead({ ...newLead, email: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Phone</label>
                                <input
                                    className="w-full border rounded-xl p-3"
                                    required
                                    value={newLead.phoneNumber || ''}
                                    onChange={e => setNewLead({ ...newLead, phoneNumber: e.target.value })}
                                />
                            </div>
                            <div className="flex gap-4 pt-4">
                                <Button type="button" variant="outline" className="flex-1" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                                <Button type="submit" className="flex-1">Create Lead</Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            {/* Detail/Edit Modal */}
            {selectedLead && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <Card className="max-w-lg w-full p-8 space-y-6 animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center">
                            <h3 className="text-xl font-bold">{isEditMode ? 'Edit Prospect' : 'Prospect Details'}</h3>
                            <button onClick={() => setSelectedLead(null)} className="text-gray-400 hover:text-gray-600">
                                <XMarkIcon className="h-6 w-6" />
                            </button>
                        </div>

                        <form onSubmit={handleUpdateLead} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-black text-gray-400 uppercase mb-1">Full Name</label>
                                    <input
                                        readOnly={!isEditMode}
                                        className={`w-full border rounded-xl p-3 ${!isEditMode ? 'bg-gray-50' : 'bg-white'}`}
                                        value={selectedLead.fullName}
                                        onChange={e => setSelectedLead({ ...selectedLead, fullName: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-black text-gray-400 uppercase mb-1">Status</label>
                                    <select
                                        disabled={!isEditMode}
                                        className={`w-full border rounded-xl p-3 ${!isEditMode ? 'bg-gray-50' : 'bg-white'}`}
                                        value={selectedLead.status}
                                        onChange={e => setSelectedLead({ ...selectedLead, status: e.target.value })}
                                    >
                                        {['new', 'contacted', 'proposal_sent', 'converted'].map(s => (
                                            <option key={s} value={s}>{s.replace('_', ' ').toUpperCase()}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-black text-gray-400 uppercase mb-1">Email Address</label>
                                <input
                                    readOnly={!isEditMode}
                                    className={`w-full border rounded-xl p-3 ${!isEditMode ? 'bg-gray-50' : 'bg-white'}`}
                                    value={selectedLead.email}
                                    onChange={e => setSelectedLead({ ...selectedLead, email: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-black text-gray-400 uppercase mb-1">Phone Number</label>
                                <input
                                    readOnly={!isEditMode}
                                    className={`w-full border rounded-xl p-3 ${!isEditMode ? 'bg-gray-50' : 'bg-white'}`}
                                    value={selectedLead.phoneNumber}
                                    onChange={e => setSelectedLead({ ...selectedLead, phoneNumber: e.target.value })}
                                />
                            </div>

                            <div className="flex gap-4 pt-6">
                                {isEditMode ? (
                                    <>
                                        <Button type="button" variant="outline" className="flex-1" onClick={() => setIsEditMode(false)}>Cancel</Button>
                                        <Button type="submit" className="flex-1">Save Changes</Button>
                                    </>
                                ) : (
                                    <Button type="button" className="w-full" onClick={() => setIsEditMode(true)}>
                                        <PencilIcon className="h-4 w-4 mr-2" />
                                        Edit Details
                                    </Button>
                                )}
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {['new', 'contacted', 'proposal_sent', 'converted'].map(stage => (
                    <div
                        key={stage}
                        className="space-y-4"
                        onDragOver={e => e.preventDefault()}
                        onDrop={e => {
                            const id = e.dataTransfer.getData('leadId');
                            updateStatus(id, stage);
                        }}
                    >
                        <div className="flex items-center justify-between border-b pb-2">
                            <h3 className="font-bold text-gray-500 uppercase text-xs tracking-widest">{stage.replace('_', ' ')}</h3>
                            <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs font-bold">
                                {leads.filter(l => l.status === stage).length}
                            </span>
                        </div>
                        <div className="space-y-3 min-h-[400px]">
                            {leads.filter(l => l.status === stage).map(lead => (
                                <Card
                                    key={lead._id}
                                    className="p-4 hover:shadow-lg cursor-grab active:cursor-grabbing relative group transition-all"
                                    draggable
                                    onDragStart={e => e.dataTransfer.setData('leadId', lead._id)}
                                    onClick={() => {
                                        setSelectedLead(lead);
                                        setIsEditMode(false);
                                    }}
                                >
                                    <p className="font-bold text-gray-900 truncate pr-4 group-hover:text-primary-600">{lead.fullName}</p>
                                    <p className="text-xs text-gray-500 mt-1 truncate">{lead.email}</p>
                                    <div className="flex items-center gap-2 mt-4">
                                        <a
                                            href={`tel:${lead.phoneNumber}`}
                                            onClick={e => e.stopPropagation()}
                                            className="p-2 hover:bg-green-50 text-green-600 rounded-lg transition-colors border border-transparent hover:border-green-100"
                                            title="Call Prospect"
                                        >
                                            <PhoneIcon className="h-4 w-4" />
                                        </a>
                                        <a
                                            href={`mailto:${lead.email}`}
                                            onClick={e => e.stopPropagation()}
                                            className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors border border-transparent hover:border-blue-100"
                                            title="Email Prospect"
                                        >
                                            <EnvelopeIcon className="h-4 w-4" />
                                        </a>
                                        <div className="ml-auto flex items-center gap-1">
                                            <button
                                                onClick={(e) => handleDeleteLead(e, lead._id)}
                                                className="p-2 hover:bg-red-50 text-red-500 rounded-lg transition-colors border border-transparent hover:border-red-100"
                                                title="Delete Prospect"
                                            >
                                                <TrashIcon className="h-4 w-4" />
                                            </button>
                                            <EllipsisVerticalIcon className="h-5 w-5 text-gray-300 group-hover:text-gray-500" />
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default LeadManager;
