import React, { useState } from 'react';
import Card from '../../common/Card';
import { GiftIcon, TrophyIcon, StarIcon, TicketIcon, ClockIcon, BoltIcon, ArrowRightIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import api from '../../../services/api';
import { toast } from 'react-toastify';
import moment from 'moment';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

const LoyaltyStatus = ({ loyalty, onUpdate }) => {
    const [redeeming, setRedeeming] = useState(false);

    const tiers = {
        bronze: { color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-950/20', next: 'Silver', nextPoints: 500, label: 'Bronze Catalyst' },
        silver: { color: 'text-gray-400', bg: 'bg-gray-50 dark:bg-gray-800/20', next: 'Gold', nextPoints: 1500, label: 'Silver Guardian' },
        gold: { color: 'text-yellow-500', bg: 'bg-yellow-50 dark:bg-yellow-950/10', next: 'Platinum', nextPoints: 5000, label: 'Gold Sovereign' },
        platinum: { color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950/20', next: 'Maxed', nextPoints: 0, label: 'Platinum Oracle' }
    };

    const currentTier = tiers[loyalty?.tier || 'bronze'];

    const availableRewards = [
        { id: 'discount_10', name: '10% Policy Yield', description: 'Apply 10% reduction to your next renewal.', points: 200, icon: TicketIcon },
        { id: 'assessment_free', name: 'Elite Assessment', description: 'Free professional asset risk audit.', points: 500, icon: BoltIcon },
        { id: 'concierge_247', name: 'Priority Access', description: 'Unlock 24/7 VIP concierge line.', points: 1000, icon: StarIcon },
    ];

    const handleRedeem = async (reward) => {
        if (loyalty.points < reward.points) {
            toast.error("Insufficient point liquidity.");
            return;
        }

        try {
            setRedeeming(true);
            const res = await api.post('/loyalty/redeem', {
                rewardId: reward.id,
                pointsCost: reward.points
            });
            toast.success(`${reward.name} successfully unlocked.`);
            if (onUpdate) onUpdate(res.data.loyalty);
        } catch (err) {
            toast.error(err.response?.data?.message || "Redemption protocol failed.");
        } finally {
            setRedeeming(false);
        }
    };

    return (
        <div className="space-y-10 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Points Nexus */}
                <Card className="p-10 bg-primary-950 dark:bg-black text-white border-none shadow-premium relative overflow-hidden flex flex-col justify-between min-h-[300px]">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-accent-500/10 blur-[80px] rounded-full -mr-24 -mt-24"></div>

                    <div className="relative z-10">
                        <div className="flex items-center gap-4 mb-10">
                            <div className="p-4 bg-white/5 rounded-[1.5rem] backdrop-blur-md border border-white/10 shadow-2xl">
                                <TrophyIcon className="h-8 w-8 text-accent-500" />
                            </div>
                            <div>
                                <p className="text-primary-100/40 text-[10px] font-black uppercase tracking-[3px]">Capital Points</p>
                                <h3 className="text-4xl font-display font-black text-white m-0 tracking-tighter leading-none">{loyalty?.points || 0} PTS</h3>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-end">
                                <span className="text-[10px] font-black text-primary-100/30 uppercase tracking-widest">Growth to {currentTier.next}</span>
                                <span className="text-xs font-black text-accent-400">{loyalty?.points || 0} / {currentTier.nextPoints}</span>
                            </div>
                            <div className="w-full bg-white/5 rounded-full h-3 p-1 border border-white/5 overflow-hidden shadow-inner">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${Math.min(((loyalty?.points || 0) / currentTier.nextPoints) * 100, 100)}%` }}
                                    className="bg-accent-500 h-full rounded-full shadow-[0_0_15px_rgba(245,158,11,0.5)]"
                                ></motion.div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 pt-8 border-t border-white/5 relative z-10">
                        <p className="text-[9px] font-black text-primary-100/20 uppercase tracking-[4px]">Verified Loyalty Signature Active</p>
                    </div>
                </Card>

                {/* Status Tier */}
                <Card className="p-10 flex flex-col items-center justify-center text-center shadow-premium bg-white dark:bg-secondary-900 border-secondary-100 dark:border-secondary-800">
                    <p className="text-[10px] font-black text-secondary-400 dark:text-secondary-500 uppercase tracking-[4px] mb-10">Membership Authority</p>

                    <div className={clsx(
                        "w-48 h-48 rounded-[3rem] flex items-center justify-center shadow-2xl transition-all duration-700",
                        currentTier.bg
                    )}>
                        <div className="text-center">
                            <div className={clsx("text-3xl font-display font-black uppercase tracking-tight", currentTier.color)}>
                                {loyalty?.tier || 'Bronze'}
                            </div>
                            <div className="text-[8px] font-black text-secondary-300 dark:text-secondary-600 uppercase tracking-widest mt-2">Active Protocol</div>
                        </div>
                    </div>

                    <p className="mt-8 font-black text-primary-900 dark:text-white text-sm uppercase tracking-widest">{currentTier.label}</p>
                </Card>

                {/* Available Interventions */}
                <Card className="p-10 shadow-premium bg-white dark:bg-secondary-900 border-secondary-100 dark:border-secondary-800 overflow-hidden relative">
                    <h4 className="text-[10px] font-black text-primary-900 dark:text-white mb-10 uppercase tracking-[3px] flex items-center gap-3">
                        <GiftIcon className="h-5 w-5 text-accent-600" />
                        Yield Redemptions
                    </h4>

                    <div className="space-y-4">
                        {availableRewards.map((reward) => (
                            <button
                                key={reward.id}
                                disabled={redeeming || (loyalty?.points || 0) < reward.points}
                                onClick={() => handleRedeem(reward)}
                                className="w-full group text-left p-4 pr-6 border border-secondary-100 dark:border-secondary-800 rounded-3xl hover:border-accent-500 dark:hover:border-accent-500/30 hover:bg-secondary-50 dark:hover:bg-accent-500/5 transition-all flex items-center justify-between disabled:opacity-40 disabled:grayscale"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-secondary-50 dark:bg-secondary-800 rounded-2xl group-hover:bg-accent-500 group-hover:text-white transition-all">
                                        <reward.icon className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-[11px] font-black text-primary-900 dark:text-white uppercase tracking-tight leading-none">{reward.name}</p>
                                        <p className="text-[9px] text-secondary-400 dark:text-secondary-500 font-medium mt-1 uppercase tracking-tighter">{reward.points} PTS REQUIRED</p>
                                    </div>
                                </div>
                                <ArrowRightIcon className="h-4 w-4 text-secondary-200 group-hover:text-accent-500 group-hover:translate-x-1 transition-all" />
                            </button>
                        ))}
                    </div>
                </Card>
            </div>

            {/* Transaction Ledger */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12">
                <div className="space-y-6">
                    <h3 className="text-[10px] font-black text-primary-900 dark:text-white uppercase tracking-[4px] px-6">Point Transaction Ledger</h3>
                    <div className="bg-white dark:bg-secondary-900 rounded-[3rem] border border-secondary-100 dark:border-secondary-800 shadow-premium overflow-hidden">
                        {(loyalty?.transactionHistory?.length || 0) > 0 ? (
                            <div className="divide-y divide-secondary-50 dark:divide-secondary-800">
                                {[...(loyalty.transactionHistory || [])].reverse().slice(0, 5).map((tx, idx) => (
                                    <div key={idx} className="p-6 flex items-center justify-between hover:bg-secondary-50/50 dark:hover:bg-secondary-800/50 transition-all">
                                        <div className="flex items-center gap-6">
                                            <div className={clsx(
                                                "p-3 rounded-2xl",
                                                tx.type === 'earned' ? 'bg-status-success/10 text-status-success' : 'bg-status-error/10 text-status-error'
                                            )}>
                                                {tx.type === 'earned' ? <BoltIcon className="h-5 w-5" /> : <ClockIcon className="h-5 w-5" />}
                                            </div>
                                            <div>
                                                <p className="text-xs font-black text-primary-900 dark:text-white uppercase tracking-tight">{tx.reason}</p>
                                                <p className="text-[10px] text-secondary-400 dark:text-secondary-500 font-medium uppercase tracking-widest mt-1">{moment(tx.date).format('MMM D, YYYY')}</p>
                                            </div>
                                        </div>
                                        <div className={clsx(
                                            "text-sm font-black tracking-widest",
                                            tx.type === 'earned' ? 'text-status-success' : 'text-status-error'
                                        )}>
                                            {tx.type === 'earned' ? '+' : ''}{tx.points}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-20 text-center">
                                <ClockIcon className="h-10 w-10 text-secondary-200 mx-auto mb-4" />
                                <p className="text-[10px] font-black text-secondary-400 uppercase tracking-widest">No activity recorded</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="space-y-6">
                    <h3 className="text-[10px] font-black text-primary-900 dark:text-white uppercase tracking-[4px] px-6">Active Security Coupons</h3>
                    <div className="bg-white dark:bg-secondary-900 rounded-[3rem] border border-secondary-100 dark:border-secondary-800 shadow-premium overflow-hidden">
                        {(loyalty?.activeRewards?.length || 0) > 0 ? (
                            <div className="divide-y divide-secondary-50 dark:divide-secondary-800">
                                {loyalty.activeRewards.map((reward, idx) => (
                                    <div key={idx} className="p-8 flex items-center justify-between group">
                                        <div className="flex items-center gap-6">
                                            <div className="p-4 bg-primary-950 text-white rounded-2xl shadow-xl transition-all group-hover:scale-110">
                                                <TicketIcon className="h-6 w-6" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-black text-primary-900 dark:text-white uppercase tracking-tight">{reward.name}</p>
                                                <div className="flex items-center gap-2 mt-2">
                                                    <span className="text-[9px] font-black py-1 px-3 bg-secondary-100 dark:bg-secondary-800 text-secondary-500 rounded-full uppercase tracking-widest">Expires {moment(reward.expiryDate).format('MMM D')}</span>
                                                    <span className="text-[9px] font-black py-1 px-3 bg-accent-500/10 text-accent-600 rounded-full uppercase tracking-widest">ID: {reward.rewardId}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="h-10 w-10 rounded-full border border-secondary-100 dark:border-secondary-800 flex items-center justify-center text-status-success">
                                            <ShieldCheckIcon className="h-5 w-5" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-20 text-center">
                                <TicketIcon className="h-10 w-10 text-secondary-200 mx-auto mb-4" />
                                <p className="text-[10px] font-black text-secondary-400 uppercase tracking-widest">No active coupons</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoyaltyStatus;
