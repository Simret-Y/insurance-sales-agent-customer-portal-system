import React, { useState } from 'react';
import Card from '../../common/Card';
import Button from '../../common/Button';
import { UserPlusIcon, ShareIcon, EnvelopeIcon, CheckIcon, UserGroupIcon, ArrowRightIcon, MegaphoneIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import api from '../../../services/api';
import moment from 'moment';
import { motion } from 'framer-motion';

const ReferralPortal = ({ user, loyalty, onUpdate }) => {
    const [email, setEmail] = useState('');
    const [sending, setSending] = useState(false);
    const referralCode = `TS-${user?._id?.toString().slice(-6).toUpperCase()}`;

    const handleRefer = async (e) => {
        e.preventDefault();
        setSending(true);
        try {
            const res = await api.post('/loyalty/refer', { email });
            toast.success("Referral invitation sent!");
            setEmail('');
            if (onUpdate && res.data.loyalty) {
                onUpdate(res.data.loyalty);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Referral protocol failure.");
        } finally {
            setSending(false);
        }
    };

    const copyCode = () => {
        navigator.clipboard.writeText(referralCode);
        toast.info("Referral code copied to clipboard.");
    };

    return (
        <div className="space-y-12 animate-fade-in">
            <Card className="p-0 bg-primary-950 dark:bg-black border-none shadow-premium relative overflow-hidden">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent-500/10 blur-[130px] rounded-full -mr-64 -mt-64"></div>
                <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-blue-500/5 blur-[100px] rounded-full -ml-32 -mb-32"></div>

                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2">
                    <div className="p-12 md:p-16 flex flex-col justify-center">
                        <div className="inline-flex items-center gap-3 bg-accent-500/20 px-4 py-2 rounded-full text-[10px] font-black tracking-[2px] text-accent-400 mb-8 uppercase">
                            <MegaphoneIcon className="h-4 w-4" />
                            Ambassador Program
                        </div>
                        <h2 className="text-4xl md:text-5xl font-display font-black text-white mb-6 tracking-tight leading-none uppercase">
                            Expand the <br /> <span className="text-accent-500">Secure Network</span>
                        </h2>
                        <p className="text-primary-100/60 text-lg mb-10 max-w-md font-medium">
                            Enlist new members into the Tsehay ecosystem. Every successful activation generates mutual point dividends.
                        </p>

                        <div className="space-y-3">
                            <p className="text-[9px] font-black text-primary-100/30 uppercase tracking-[3px] ml-1">Your Institutional ID</p>
                            <div className="flex gap-4 p-2 bg-white/5 rounded-[2rem] border border-white/10 backdrop-blur-xl group hover:border-accent-500/30 transition-all">
                                <div className="flex-1 px-6 py-4 font-mono font-black text-2xl tracking-[5px] text-white truncate text-center">
                                    {referralCode}
                                </div>
                                <button
                                    onClick={copyCode}
                                    className="bg-accent-600 hover:bg-accent-500 text-white px-8 rounded-[1.5rem] font-black uppercase text-[10px] tracking-widest transition-all shadow-xl shadow-accent-600/20"
                                >
                                    Replicate
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white/5 backdrop-blur-sm p-12 md:p-16 border-l border-white/5 flex flex-col justify-center">
                        <div className="bg-white dark:bg-secondary-900 p-10 rounded-[3rem] shadow-2xl border border-secondary-100 dark:border-secondary-800">
                            <h3 className="text-primary-900 dark:text-white text-xl font-display font-black mb-8 flex items-center gap-3 uppercase tracking-tight">
                                <EnvelopeIcon className="h-6 w-6 text-accent-600" />
                                Direct Invitation
                            </h3>
                            <form onSubmit={handleRefer} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black text-secondary-400 uppercase tracking-widest ml-1">Target Email Vector</label>
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full px-6 py-4 bg-secondary-50 dark:bg-secondary-800 border-none rounded-2xl text-secondary-900 dark:text-white focus:ring-2 focus:ring-accent-500 outline-none font-medium transition-all"
                                        placeholder="institutional@protocol.com"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="btn-accent w-full py-5 text-xs font-black tracking-[3px] uppercase shadow-2xl disabled:opacity-50"
                                    disabled={sending}
                                >
                                    {sending ? 'Transmitting...' : 'Execute Invitation'}
                                </button>
                            </form>
                            <div className="mt-8 flex items-center gap-3 px-4 py-3 bg-secondary-50 dark:bg-secondary-800 rounded-2xl">
                                <CheckIcon className="h-4 w-4 text-status-success" />
                                <span className="text-[10px] font-black text-secondary-500 uppercase tracking-tighter">Verified payout: 100 ETB + 50 PTS</span>
                            </div>
                        </div>
                    </div>
                </div>
            </Card>

            {/* Invitation History */}
            <div className="space-y-6">
                <h3 className="text-[10px] font-black text-primary-900 dark:text-white uppercase tracking-[4px] px-6 flex items-center gap-3">
                    <UserGroupIcon className="h-5 w-5 text-accent-600" />
                    Network Expansion Log
                </h3>

                <div className="bg-white dark:bg-secondary-900 rounded-[3.5rem] border border-secondary-100 dark:border-secondary-800 shadow-premium overflow-hidden">
                    {loyalty?.referrals?.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-secondary-50 dark:border-secondary-800 bg-secondary-50/30 dark:bg-secondary-800/30">
                                        <th className="py-6 px-10 text-[10px] font-black text-secondary-400 uppercase tracking-[3px]">Target Entity</th>
                                        <th className="py-6 px-10 text-[10px] font-black text-secondary-400 uppercase tracking-[3px]">Status</th>
                                        <th className="py-6 px-10 text-[10px] font-black text-secondary-400 uppercase tracking-[3px]">Timestamp</th>
                                        <th className="py-6 px-10 text-right text-[10px] font-black text-secondary-400 uppercase tracking-[3px]">Dividend</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-secondary-50 dark:divide-secondary-800">
                                    {[...loyalty.referrals].reverse().map((ref, idx) => (
                                        <tr key={idx} className="hover:bg-secondary-50/50 dark:hover:bg-secondary-800/50 transition-all group">
                                            <td className="py-6 px-10 font-bold text-primary-900 dark:text-white uppercase tracking-tight text-sm">{ref.email}</td>
                                            <td className="py-6 px-10">
                                                <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${ref.status === 'paid' ? 'bg-status-success/10 text-status-success border-status-success/20' :
                                                        ref.status === 'policy_purchased' ? 'bg-accent-500/10 text-accent-600 border-accent-500/20' :
                                                            ref.status === 'joined' ? 'bg-blue-500/10 text-blue-600 border-blue-500/20' :
                                                                'bg-yellow-500/10 text-yellow-600 border-yellow-500/20'
                                                    }`}>
                                                    {ref.status.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td className="py-6 px-10 text-xs font-black text-secondary-400 uppercase tracking-widest">
                                                {moment(ref.date).format('MMM D, YYYY')}
                                            </td>
                                            <td className="py-6 px-10 text-right">
                                                <div className="flex flex-col items-end">
                                                    <span className="text-xs font-black text-status-success uppercase tracking-widest">+50 PTS</span>
                                                    {ref.status === 'policy_purchased' && <span className="text-[8px] font-black text-accent-600 uppercase tracking-[2px] mt-1">ETB 100 REWARD</span>}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="py-24 text-center">
                            <div className="w-20 h-20 bg-secondary-50 dark:bg-secondary-800 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                                <UserGroupIcon className="h-10 w-10 text-secondary-200" />
                            </div>
                            <p className="text-[10px] font-black text-secondary-400 uppercase tracking-[4px]">No neural link activity detected</p>
                            <p className="text-xs text-secondary-300 dark:text-secondary-600 mt-2">Initialize your first activation above</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ReferralPortal;
