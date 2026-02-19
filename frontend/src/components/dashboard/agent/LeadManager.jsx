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
    TrashIcon,
    ChartBarIcon,
    ArrowPathIcon
} from '@heroicons/react/24/outline';
import LoadingSpinner from '../../ui/LoadingSpinner';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import moment from 'moment';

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
            toast.success("Identity registered in pipeline!");
            setIsModalOpen(false);
            setNewLead({ fullName: '', email: '', phoneNumber: '', source: 'manual' });
            fetchLeads();
        } catch (err) {
            const errorMsg = err.response?.data?.message || err.message || "Failed to catalog lead";
            toast.error(errorMsg);
        }
    };

    const handleUpdateLead = async (e) => {
        e.preventDefault();
        try {
            await api.patch(`/leads/${selectedLead._id}`, selectedLead);
            toast.success("Prospect profile synchronized.");
            setIsEditMode(false);
            fetchLeads();
        } catch (err) {
            toast.error("Failed to update registry.");
        }
    };

    const updateStatus = async (id, status) => {
        try {
            await api.patch(`/leads/${id}/status`, { status });
            toast.success(`Pipeline stage set to ${status.replace('_', ' ')}`);
            setLeads(leads.map(l => l._id === id ? { ...l, status } : l));
        } catch (err) {
            toast.error("Failed to transition stage.");
        }
    };

    const handleDeleteLead = async (e, id) => {
        e.stopPropagation();
        if (!window.confirm("Purge this prospect from the registry?")) return;
        try {
            await api.delete(`/leads/${id}`);
            toast.success("Prospect purged.");
            setLeads(leads.filter(l => l._id !== id));
        } catch (err) {
            toast.error("Deletion protocol failed.");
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
            toast.success("Demo pipeline nodes generated.");
            fetchLeads();
        } catch (err) {
            toast.error("Seeding operation failed.");
        }
    }

    if (loading) return <LoadingSpinner message="Decrypting Pipeline Data..." />;

    const stages = [
        { id: 'new', name: 'Prospect Intake', color: 'bg-primary-900' },
        { id: 'contacted', name: 'Active Dialog', color: 'bg-accent-600' },
        { id: 'proposal_sent', name: 'Terms Dispatched', color: 'bg-status-warning' },
        { id: 'converted', name: 'Lifecycle Conversion', color: 'bg-status-success' }
    ];

    return (
        <div className="space-y-10 pb-20">
            {/* Enterprise Pipeline Header */}
            <div className="bg-primary-900 p-10 md:p-12 rounded-[2.5rem] shadow-premium relative overflow-hidden text-white">
                <div className="absolute top-0 right-0 w-1/3 h-full bg-accent-500/5 blur-[100px] rounded-full pointer-events-none"></div>
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                    <div>
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-3 bg-accent-600 rounded-2xl shadow-xl shadow-accent-600/20">
                                <FunnelIcon className="h-6 w-6 text-white" />
                            </div>
                            <h2 className="text-3xl md:text-4xl font-display font-black tracking-tight">Sales <span className="text-accent-400">Pipeline</span></h2>
                        </div>
                        <p className="text-primary-100/60 text-xs font-black uppercase tracking-[3px]">Agent Acquisition & Conversion Center</p>
                    </div>
                    <div className="flex gap-4">
                        {leads.length === 0 && (
                            <Button variant="outline" onClick={seedSampleLeads} className="border-white/20 text-white hover:bg-white/10 rounded-2xl">Initialize Samples</Button>
                        )}
                        <Button onClick={() => setIsModalOpen(true)} className="bg-accent-600 text-white hover:bg-accent-500 rounded-2xl h-14 px-10 font-black uppercase tracking-widest text-[11px] shadow-xl shadow-accent-600/20 border-none">
                            <PlusIcon className="h-5 w-5 mr-3" />
                            Manual Node Intake
                        </Button>
                    </div>
                </div>
            </div>

            {/* Addition Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 bg-primary-900/60 backdrop-blur-md flex items-center justify-center z-[100] p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        >
                            <Card className="max-w-md w-full p-10 space-y-8 rounded-[3rem] shadow-2xl border-none">
                                <div>
                                    <h3 className="text-2xl font-display font-black text-primary-900">Prospect Registry</h3>
                                    <p className="text-[10px] font-black text-secondary-400 uppercase tracking-widest mt-2">Manual Node Insertion</p>
                                </div>
                                <form onSubmit={handleAddLead} className="space-y-5">
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-[10px] font-black text-secondary-400 uppercase tracking-widest mb-2 px-1">Full Legal Name</label>
                                            <input
                                                className="w-full bg-secondary-50 border border-secondary-100 rounded-2xl p-4 font-bold text-primary-900 outline-none focus:ring-2 focus:ring-primary-900/10 transition-all"
                                                required
                                                placeholder="Dawit Abebe..."
                                                value={newLead.fullName}
                                                onChange={e => setNewLead({ ...newLead, fullName: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-black text-secondary-400 uppercase tracking-widest mb-2 px-1">Email Interface</label>
                                            <input
                                                type="email"
                                                className="w-full bg-secondary-50 border border-secondary-100 rounded-2xl p-4 font-bold text-primary-900 outline-none focus:ring-2 focus:ring-primary-900/10 transition-all"
                                                required
                                                placeholder="dawit@example.com"
                                                value={newLead.email}
                                                onChange={e => setNewLead({ ...newLead, email: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-black text-secondary-400 uppercase tracking-widest mb-2 px-1">Tele-Comms Link</label>
                                            <input
                                                className="w-full bg-secondary-50 border border-secondary-100 rounded-2xl p-4 font-bold text-primary-900 outline-none focus:ring-2 focus:ring-primary-900/10 transition-all"
                                                required
                                                placeholder="+251 9..."
                                                value={newLead.phoneNumber || ''}
                                                onChange={e => setNewLead({ ...newLead, phoneNumber: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div className="flex gap-4 pt-4">
                                        <Button type="button" variant="outline" className="flex-1 rounded-2xl h-14 border-secondary-200 text-secondary-500 font-black uppercase tracking-widest text-[10px]" onClick={() => setIsModalOpen(false)}>Abort</Button>
                                        <Button type="submit" className="flex-1 bg-primary-900 text-white rounded-2xl h-14 font-black uppercase tracking-widest text-[10px] shadow-xl shadow-primary-900/20">Finalize</Button>
                                    </div>
                                </form>
                            </Card>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Detail/Edit Modal */}
            <AnimatePresence>
                {selectedLead && (
                    <div className="fixed inset-0 bg-primary-900/60 backdrop-blur-md flex items-center justify-center z-[100] p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="max-w-lg w-full"
                        >
                            <Card className="p-10 space-y-8 rounded-[3rem] shadow-2xl border-none">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <h3 className="text-2xl font-display font-black text-primary-900">{isEditMode ? 'Modify Prospect' : 'Prospect Diagnostics'}</h3>
                                        <p className="text-[10px] font-black text-secondary-400 uppercase tracking-widest mt-2">{isEditMode ? 'Updating Protocol' : 'Identity Verification'}</p>
                                    </div>
                                    <button onClick={() => setSelectedLead(null)} className="h-12 w-12 flex items-center justify-center bg-secondary-100 rounded-2xl text-secondary-400 hover:text-secondary-600 transition-colors">
                                        <XMarkIcon className="h-6 w-6" />
                                    </button>
                                </div>

                                <form onSubmit={handleUpdateLead} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-[10px] font-black text-secondary-400 uppercase tracking-widest mb-2 px-1">Identity UID</label>
                                                <input
                                                    readOnly={!isEditMode}
                                                    className={clsx(
                                                        "w-full rounded-2xl p-4 font-bold text-primary-900 outline-none transition-all border",
                                                        !isEditMode ? "bg-secondary-50 border-secondary-50" : "bg-white border-secondary-200 focus:ring-2 focus:ring-primary-900/10"
                                                    )}
                                                    value={selectedLead.fullName}
                                                    onChange={e => setSelectedLead({ ...selectedLead, fullName: e.target.value })}
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-[10px] font-black text-secondary-400 uppercase tracking-widest mb-2 px-1">Pipeline Stage</label>
                                                <select
                                                    disabled={!isEditMode}
                                                    className={clsx(
                                                        "w-full rounded-2xl p-4 font-bold text-primary-900 outline-none transition-all border appearance-none",
                                                        !isEditMode ? "bg-secondary-50 border-secondary-50 cursor-not-allowed" : "bg-white border-secondary-200 focus:ring-2 focus:ring-primary-900/10"
                                                    )}
                                                    value={selectedLead.status}
                                                    onChange={e => setSelectedLead({ ...selectedLead, status: e.target.value })}
                                                >
                                                    {stages.map(s => (
                                                        <option key={s.id} value={s.id}>{s.name.toUpperCase()}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-[10px] font-black text-secondary-400 uppercase tracking-widest mb-2 px-1">Comm Channel</label>
                                                <input
                                                    readOnly={!isEditMode}
                                                    className={clsx(
                                                        "w-full rounded-2xl p-4 font-bold text-primary-900 outline-none transition-all border",
                                                        !isEditMode ? "bg-secondary-50 border-secondary-50" : "bg-white border-secondary-200 focus:ring-2 focus:ring-primary-900/10"
                                                    )}
                                                    value={selectedLead.email}
                                                    onChange={e => setSelectedLead({ ...selectedLead, email: e.target.value })}
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-[10px] font-black text-secondary-400 uppercase tracking-widest mb-2 px-1">Mobile Interface</label>
                                                <input
                                                    readOnly={!isEditMode}
                                                    className={clsx(
                                                        "w-full rounded-2xl p-4 font-bold text-primary-900 outline-none transition-all border",
                                                        !isEditMode ? "bg-secondary-50 border-secondary-50" : "bg-white border-secondary-200 focus:ring-2 focus:ring-primary-900/10"
                                                    )}
                                                    value={selectedLead.phoneNumber}
                                                    onChange={e => setSelectedLead({ ...selectedLead, phoneNumber: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex gap-4 pt-6">
                                        {isEditMode ? (
                                            <>
                                                <Button type="button" variant="outline" className="flex-1 h-14 rounded-2xl border-secondary-200 text-secondary-500 font-black uppercase tracking-widest text-[10px]" onClick={() => setIsEditMode(false)}>Abort</Button>
                                                <Button type="submit" className="flex-1 h-14 bg-primary-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-primary-900/20">Sync Changes</Button>
                                            </>
                                        ) : (
                                            <Button type="button" className="w-full h-14 bg-primary-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-primary-900/20" onClick={() => setIsEditMode(true)}>
                                                <PencilIcon className="h-4 w-4 mr-3" />
                                                Authorize Modifications
                                            </Button>
                                        )}
                                    </div>
                                </form>
                            </Card>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Pipeline Stage Visualization */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {stages.map(stage => (
                    <div
                        key={stage.id}
                        className="space-y-6"
                        onDragOver={e => e.preventDefault()}
                        onDrop={e => {
                            const id = e.dataTransfer.getData('leadId');
                            updateStatus(id, stage.id);
                        }}
                    >
                        <div className="flex items-center justify-between px-4">
                            <div className="flex items-center gap-3">
                                <div className={clsx("h-2 w-2 rounded-full", stage.color)}></div>
                                <h3 className="font-display font-black text-primary-900 uppercase text-[10px] tracking-[3px]">{stage.name}</h3>
                            </div>
                            <span className="bg-secondary-100 text-primary-900 px-3 py-1 rounded-full text-[10px] font-black">
                                {leads.filter(l => l.status === stage.id).length}
                            </span>
                        </div>

                        <div className="space-y-4 min-h-[600px] p-2 bg-secondary-50/50 rounded-[3rem] border border-secondary-100/50 transition-all">
                            <AnimatePresence mode="popLayout">
                                {leads.filter(l => l.status === stage.id).map(lead => (
                                    <motion.div
                                        layout
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        key={lead._id}
                                    >
                                        <Card
                                            className="p-6 hover:shadow-premium cursor-grab active:cursor-grabbing relative group transition-all rounded-[2rem] border-secondary-100/50"
                                            draggable
                                            onDragStart={e => e.dataTransfer.setData('leadId', lead._id)}
                                            onClick={() => {
                                                setSelectedLead(lead);
                                                setIsEditMode(false);
                                            }}
                                        >
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="h-12 w-12 rounded-2xl bg-secondary-100 text-primary-900 flex items-center justify-center font-black text-xs">
                                                    {lead.fullName.split(' ').map(n => n[0]).join('')}
                                                </div>
                                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={(e) => handleDeleteLead(e, lead._id)}
                                                        className="p-2 hover:bg-status-error/10 text-status-error rounded-xl transition-colors border border-transparent hover:border-status-error/20"
                                                    >
                                                        <TrashIcon className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>

                                            <p className="font-display font-black text-primary-900 leading-tight truncate mb-1">{lead.fullName}</p>
                                            <p className="text-[10px] text-secondary-400 font-bold truncate uppercase tracking-widest">{lead.email}</p>

                                            <div className="mt-8 flex items-center justify-between border-t border-secondary-50 pt-4">
                                                <div className="flex gap-2">
                                                    <a
                                                        href={`tel:${lead.phoneNumber}`}
                                                        onClick={e => e.stopPropagation()}
                                                        className="h-10 w-10 bg-secondary-50 text-secondary-400 hover:bg-status-success/10 hover:text-status-success rounded-xl flex items-center justify-center transition-all border border-secondary-100"
                                                    >
                                                        <PhoneIcon className="h-4 w-4" />
                                                    </a>
                                                    <a
                                                        href={`mailto:${lead.email}`}
                                                        onClick={e => e.stopPropagation()}
                                                        className="h-10 w-10 bg-secondary-50 text-secondary-400 hover:bg-primary-100 hover:text-primary-900 rounded-xl flex items-center justify-center transition-all border border-secondary-100"
                                                    >
                                                        <EnvelopeIcon className="h-4 w-4" />
                                                    </a>
                                                </div>
                                                <EllipsisVerticalIcon className="h-5 w-5 text-secondary-200 group-hover:text-secondary-400 transition-colors" />
                                            </div>
                                        </Card>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                            {leads.filter(l => l.status === stage.id).length === 0 && (
                                <div className="h-40 flex flex-col items-center justify-center opacity-20 transition-all pointer-events-none">
                                    <ChartBarIcon className="h-8 w-8 text-primary-900 mb-2" />
                                    <p className="text-[10px] font-black uppercase tracking-widest">Stage Empty</p>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default LeadManager;

