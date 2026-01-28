import React, { useState } from 'react';
import Card from '../../common/Card';
import Button from '../../common/Button';
import { UserPlusIcon, ShareIcon, EnvelopeIcon, CheckIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import api from '../../../services/api';
import moment from 'moment';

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
            toast.error("Failed to send referral");
        } finally {
            setSending(false);
        }
    };

    const copyCode = () => {
        navigator.clipboard.writeText(referralCode);
        toast.info("Referral code copied!");
    };

    return (
        <div className="space-y-8">
            <Card className="p-8 bg-gradient-to-r from-primary-600 to-blue-700 text-white border-none overflow-hidden relative">
                <div className="absolute right-0 top-0 -mr-16 -mt-16 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>

                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <div>
                        <div className="inline-flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full text-sm font-bold mb-6">
                            <UserPlusIcon className="h-4 w-4" />
                            GET 100 POINTS
                        </div>
                        <h2 className="text-4xl font-black mb-4">Invite your friends & family</h2>
                        <p className="text-primary-100 text-lg mb-8">
                            Share the gift of security. Refer a friend to Tsehay Insurance and
                            both of you will receive bonus loyalty points.
                        </p>

                        <div className="flex gap-4 p-2 bg-white/10 rounded-2xl border border-white/20">
                            <div className="flex-1 px-4 py-3 font-mono font-bold text-xl tracking-widest truncate">
                                {referralCode}
                            </div>
                            <Button onClick={copyCode} className="bg-white text-primary-700 hover:bg-primary-50">
                                Copy Link
                            </Button>
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-3xl shadow-2xl">
                        <h3 className="text-gray-900 text-xl font-bold mb-6 flex items-center gap-2">
                            <EnvelopeIcon className="h-6 w-6 text-primary-600" />
                            Send Invitation
                        </h3>
                        <form onSubmit={handleRefer} className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Friend's Email Address</label>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl text-gray-900 focus:ring-2 focus:ring-primary-500 outline-none"
                                    placeholder="name@example.com"
                                />
                            </div>
                            <Button type="submit" className="w-full py-4 text-lg" disabled={sending}>
                                {sending ? 'Sending...' : 'Send Invite'}
                            </Button>
                            <p className="text-center text-xs text-gray-400 mt-4">
                                By sending an invite, you agree to our referral terms and conditions.
                            </p>
                        </form>
                    </div>
                </div>
            </Card>

            {/* Invitation History */}
            <Card className="p-8">
                <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <UserGroupIcon className="h-6 w-6 text-primary-600" />
                    Recent Invitations
                </h3>

                {loyalty?.referrals?.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b text-gray-400 text-[10px] font-black uppercase tracking-widest">
                                    <th className="pb-3 px-4">Friend's Email</th>
                                    <th className="pb-3 px-4">Status</th>
                                    <th className="pb-3 px-4">Date</th>
                                    <th className="pb-3 px-4 text-right">Reward</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {[...loyalty.referrals].reverse().map((ref, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                        <td className="py-4 px-4 font-medium text-gray-900">{ref.email}</td>
                                        <td className="py-4 px-4">
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-tighter ${ref.status === 'policy_purchased' ? 'bg-green-100 text-green-700' :
                                                ref.status === 'joined' ? 'bg-blue-100 text-blue-700' :
                                                    'bg-yellow-100 text-yellow-700'
                                                }`}>
                                                {ref.status.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="py-4 px-4 text-xs text-gray-500">
                                            {moment(ref.date).format('MMM D, YYYY')}
                                        </td>
                                        <td className="py-4 px-4 text-right">
                                            <span className="text-xs font-bold text-emerald-600">+50 PTS</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center py-12 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-100">
                        <UserGroupIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500 font-medium">No invitations sent yet. Start sharing!</p>
                    </div>
                )}
            </Card>
        </div>
    );
};

export default ReferralPortal;
