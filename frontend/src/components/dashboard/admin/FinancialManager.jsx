import React, { useState, useEffect } from 'react';
import api from '../../../services/api';
import Card from '../../common/Card';
import Button from '../../common/Button';
import {
    BanknotesIcon,
    ArrowPathIcon,
    CheckCircleIcon,
    ExclamationCircleIcon,
    TableCellsIcon,
    ClipboardDocumentIcon
} from '@heroicons/react/24/outline';
import LoadingSpinner from '../../ui/LoadingSpinner';
import { toast } from 'react-toastify';
import moment from 'moment';

const FinancialManager = () => {
    const [transactions, setTransactions] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [reconciling, setReconciling] = useState(false);
    const [filter, setFilter] = useState({ status: '', reconciled: '', paymentType: '' });
    const [selectedTx, setSelectedTx] = useState(null);
    const [showFilter, setShowFilter] = useState(false);

    useEffect(() => {
        fetchFinancialData();
    }, [filter]);

    const fetchFinancialData = async () => {
        try {
            setLoading(true);
            const [transRes, statsRes] = await Promise.all([
                api.get('/payments/transactions', {
                    params: {
                        limit: 50,
                        status: filter.status || undefined,
                        reconciled: filter.reconciled === '' ? undefined : filter.reconciled,
                        paymentType: filter.paymentType || undefined
                    }
                }),
                api.get('/payments/reconciliation/stats')
            ]);
            setTransactions(transRes.data.transactions || []);
            setStats(statsRes.data);
        } catch (err) {
            console.error("Failed to fetch financial data", err);
            toast.error("Failed to update financial records");
        } finally {
            setLoading(false);
        }
    };

    const runReconciliation = async () => {
        setReconciling(true);
        try {
            const res = await api.post('/payments/reconcile-daily');
            toast.success(`Reconciliation complete! ${res.data.count} records updated`);
            fetchFinancialData();
        } catch (err) {
            toast.error("Reconciliation failed");
        } finally {
            setReconciling(false);
        }
    };

    const handleManualReconcile = async (txId) => {
        try {
            const res = await api.post(`/payments/reconcile/${txId}`, {
                reference: `MANUAL-${moment().format('YYYYMMDD')}-${Math.floor(1000 + Math.random() * 9000)}`
            });
            toast.success("Transaction reconciled");

            // Update local state
            setTransactions(prev => prev.map(t => t._id === txId ? res.data.payment : t));
            if (selectedTx?._id === txId) setSelectedTx(res.data.payment);

            // Refresh stats to update unreconciled totals
            const statsRes = await api.get('/payments/reconciliation/stats');
            setStats(statsRes.data);
        } catch (err) {
            toast.error("Manual reconciliation failed");
        }
    };

    if (loading) return <LoadingSpinner message="Fetching financial records..." />;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <BanknotesIcon className="h-8 w-8 text-emerald-600" />
                    <h2 className="text-2xl font-bold text-gray-900">Financial Reconciliation</h2>
                </div>
                <Button onClick={runReconciliation} disabled={reconciling} className="bg-emerald-600 hover:bg-emerald-700">
                    <ArrowPathIcon className={`h-5 w-5 mr-2 ${reconciling ? 'animate-spin' : ''}`} />
                    {reconciling ? 'Processing...' : 'Run Daily Reconcile'}
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="p-6">
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Unreconciled Amount</p>
                    <h3 className="text-3xl font-black text-rose-600">ETB {stats?.unreconciledAmount?.toLocaleString()}</h3>
                    <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                        <ExclamationCircleIcon className="h-4 w-4" />
                        Requires immediate attention
                    </p>
                </Card>
                <Card className="p-6">
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Total Collections (24h)</p>
                    <h3 className="text-3xl font-black text-emerald-600">ETB {stats?.totalCollections?.toLocaleString()}</h3>
                    <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                        <CheckCircleIcon className="h-4 w-4" />
                        88% reconciled automatically
                    </p>
                </Card>
                <Card className="p-6">
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Pending Payouts</p>
                    <h3 className="text-3xl font-black text-blue-600">ETB {stats?.pendingPayouts?.toLocaleString()}</h3>
                    <p className="text-xs text-gray-500 mt-2">To Agents and Claimants</p>
                </Card>
            </div>

            <Card className="p-6">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                        <TableCellsIcon className="h-5 w-5 text-gray-400" />
                        Transaction Ledger
                    </h3>
                    <div className="flex gap-2 relative">
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setShowFilter(!showFilter)}
                            className={showFilter ? 'bg-gray-100' : ''}
                        >
                            Filter {(filter.status || filter.reconciled) && '●'}
                        </Button>
                        {showFilter && (
                            <div className="absolute top-10 right-0 z-20 bg-white shadow-2xl border rounded-xl p-4 w-64 space-y-4 animate-in fade-in slide-in-from-top-2">
                                <div>
                                    <label className="text-[10px] font-black uppercase text-gray-400">Payment Status</label>
                                    <select
                                        className="w-full mt-1 text-sm border-gray-200 rounded-lg"
                                        value={filter.status}
                                        onChange={(e) => setFilter({ ...filter, status: e.target.value })}
                                    >
                                        <option value="">All Statuses</option>
                                        <option value="completed">Completed</option>
                                        <option value="pending">Pending</option>
                                        <option value="failed">Failed</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black uppercase text-gray-400">Payment Type</label>
                                    <select
                                        className="w-full mt-1 text-sm border-gray-200 rounded-lg"
                                        value={filter.paymentType}
                                        onChange={(e) => setFilter({ ...filter, paymentType: e.target.value })}
                                    >
                                        <option value="">All Types</option>
                                        <option value="premium">Premium</option>
                                        <option value="claim">Claim</option>
                                        <option value="commission">Commission</option>
                                        <option value="referral">Referral</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black uppercase text-gray-400">Reconciliation</label>
                                    <select
                                        className="w-full mt-1 text-sm border-gray-200 rounded-lg"
                                        value={filter.reconciled}
                                        onChange={(e) => setFilter({ ...filter, reconciled: e.target.value })}
                                    >
                                        <option value="">Either</option>
                                        <option value="true">Reconciled</option>
                                        <option value="false">Unreconciled</option>
                                    </select>
                                </div>
                                <Button size="sm" className="w-full" variant="outline" onClick={() => setFilter({ status: '', reconciled: '' })}>Clear All</Button>
                            </div>
                        )}
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                                // Mock Export
                                toast.info("Exporting ledger to CSV...");
                            }}
                        >
                            Export
                        </Button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b text-gray-400 text-[10px] font-black uppercase tracking-widest">
                                <th className="pb-3 px-4">Ref ID</th>
                                <th className="pb-3 px-4">Type</th>
                                <th className="pb-3 px-4">Amount</th>
                                <th className="pb-3 px-4">Date</th>
                                <th className="pb-3 px-4">Method</th>
                                <th className="pb-3 px-4">Status</th>
                                <th className="pb-3 px-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {transactions.map(tx => (
                                <tr key={tx._id} className="hover:bg-gray-50 transition-colors group">
                                    <td className="py-4 px-4 font-mono text-xs">{tx.transactionId || tx._id.slice(-8)}</td>
                                    <td className="py-4 px-4 text-xs font-bold capitalize">{tx.paymentType?.replace('_', ' ')}</td>
                                    <td className="py-4 px-4 font-black">ETB {tx.amount.toLocaleString()}</td>
                                    <td className="py-4 px-4 text-xs text-gray-500">{moment(tx.createdAt).format('MMM D, HH:mm')}</td>
                                    <td className="py-4 px-4">
                                        <span className="text-xs font-bold bg-gray-100 px-2 py-0.5 rounded-full">{tx.paymentMethod?.provider || tx.paymentMethod?.type || tx.paymentMethod}</span>
                                    </td>
                                    <td className="py-4 px-4">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-tighter ${tx.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {tx.reconciled ? 'Reconciled' : 'Unreconciled'}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4 text-right">
                                        <button
                                            onClick={() => setSelectedTx(tx)}
                                            className="text-primary-600 font-bold text-xs hover:underline opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            Audit
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Transaction Audit Modal */}
            {selectedTx && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="bg-slate-50 p-6 border-b flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-bold text-slate-900">Transaction Audit View</h3>
                                <p className="text-xs font-mono text-slate-500">{selectedTx.transactionId}</p>
                            </div>
                            <button onClick={() => setSelectedTx(null)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                                <ArrowPathIcon className="h-5 w-5 rotate-45" />
                            </button>
                        </div>

                        <div className="p-8 space-y-8 overflow-y-auto max-h-[70vh]">
                            {/* Summary Cards */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                    <p className="text-[10px] font-black text-slate-400 mb-1 uppercase tracking-widest">Amount & Status</p>
                                    <p className="text-xl font-black text-slate-900">ETB {selectedTx.amount?.toLocaleString()}</p>
                                    <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${selectedTx.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                        {selectedTx.status}
                                    </span>
                                </div>
                                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                    <p className="text-[10px] font-black text-slate-400 mb-1 uppercase tracking-widest">Payment Method</p>
                                    <p className="text-sm font-bold text-slate-800">{selectedTx.paymentMethod?.provider || 'Unknown'}</p>
                                    <p className="text-[10px] text-slate-500">Gateway: {selectedTx.paymentGateway}</p>
                                </div>
                            </div>

                            {/* Details List */}
                            <div className="space-y-4">
                                <h4 className="text-sm font-black text-slate-900 border-b pb-2 uppercase tracking-widest">Transaction Metadata</h4>
                                <div className="grid grid-cols-2 gap-y-6 text-sm">
                                    <div>
                                        <p className="text-xs text-slate-400 uppercase font-bold">Purpose</p>
                                        <p className="font-semibold text-slate-700 capitalize">{selectedTx.paymentType} - {selectedTx.paymentPurpose?.replace('_', ' ')}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-400 uppercase font-bold">Recipient</p>
                                        <p className="font-semibold text-slate-700">{selectedTx.userId?.fullName || 'External Account'}</p>
                                        <p className="text-[10px] text-slate-400 italic">{selectedTx.userId?.email}</p>

                                        {/* Bank Details Section */}
                                        {selectedTx.userId?.bankAccount?.accountNumber && (
                                            <div className="mt-2 bg-slate-100 p-2 rounded-lg border border-slate-200">
                                                <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Bank Details</p>
                                                <p className="text-xs font-bold text-slate-800">{selectedTx.userId.bankAccount.bankName}</p>
                                                <div className="flex items-center justify-between gap-2">
                                                    <p className="font-mono text-xs text-slate-600">{selectedTx.userId.bankAccount.accountNumber}</p>
                                                    <button
                                                        onClick={() => {
                                                            navigator.clipboard.writeText(selectedTx.userId.bankAccount.accountNumber);
                                                            toast.success("Account Copied");
                                                        }}
                                                        className="text-primary-600 hover:text-primary-700"
                                                        title="Copy"
                                                    >
                                                        <ClipboardDocumentIcon className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-400 uppercase font-bold">Processed Date</p>
                                        <p className="font-semibold text-slate-700">{moment(selectedTx.paymentDate || selectedTx.createdAt).format('YYYY-MM-DD HH:mm:ss')}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-400 uppercase font-bold text-indigo-600">Processed By</p>
                                        <p className="font-semibold text-indigo-700">{selectedTx.processedBy?.fullName || 'System/Gateway'}</p>
                                    </div>
                                    {selectedTx.paymentType === 'claim' && selectedTx.approvedByOfficerId && (
                                        <div>
                                            <p className="text-xs text-slate-400 uppercase font-bold text-emerald-600">Approved By Officer</p>
                                            <p className="font-semibold text-emerald-700">{selectedTx.approvedByOfficerId?.fullName}</p>
                                        </div>
                                    )}
                                    {selectedTx.reconciled && (
                                        <div>
                                            <p className="text-xs text-slate-400 uppercase font-bold text-emerald-600">Reconciled By</p>
                                            <p className="font-semibold text-emerald-700">{selectedTx.reconciledBy?.fullName || 'Auto-Reconciled'}</p>
                                            <p className="text-[10px] text-emerald-500 font-mono">Ref: {selectedTx.reconciliationReference}</p>
                                        </div>
                                    )}
                                    <div className="col-span-2">
                                        <p className="text-xs text-slate-400 uppercase font-bold">Description</p>
                                        <p className="font-semibold text-slate-700">{selectedTx.description}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Audit Trail */}
                            <div className="space-y-4">
                                <h4 className="text-sm font-black text-slate-900 border-b pb-2 uppercase tracking-widest">Audit Trail</h4>
                                <div className="space-y-4">
                                    {selectedTx.auditTrail?.map((entry, idx) => (
                                        <div key={idx} className="flex gap-4 items-start">
                                            <div className="h-2 w-2 rounded-full bg-primary-500 mt-1.5 shrink-0"></div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-800">{entry.description}</p>
                                                <p className="text-[10px] text-slate-400 uppercase font-black">{moment(entry.timestamp).format('MMM D, HH:mm:ss')}</p>
                                            </div>
                                        </div>
                                    )) || <p className="text-xs text-slate-400 italic">No audit trail available for this record.</p>}
                                </div>
                            </div>
                        </div>

                        <div className="p-6 bg-slate-50 border-t flex justify-end gap-3">
                            <Button variant="outline" onClick={() => setSelectedTx(null)}>Close</Button>
                            {!selectedTx.reconciled && selectedTx.status === 'completed' && (
                                <Button
                                    className="bg-emerald-600 hover:bg-emerald-700 font-bold"
                                    onClick={() => handleManualReconcile(selectedTx._id)}
                                >
                                    Manual Reconcile
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FinancialManager;
