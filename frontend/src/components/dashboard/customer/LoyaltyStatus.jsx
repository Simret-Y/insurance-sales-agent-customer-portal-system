import React from 'react';
import Card from '../../common/Card';
import { GiftIcon, TrophyIcon, StarIcon, TicketIcon } from '@heroicons/react/24/outline';

const LoyaltyStatus = ({ loyalty }) => {
    const tiers = {
        bronze: { color: 'text-orange-600', bg: 'bg-orange-50', next: 'Silver', nextPoints: 500 },
        silver: { color: 'text-gray-400', bg: 'bg-gray-50', next: 'Gold', nextPoints: 1500 },
        gold: { color: 'text-yellow-500', bg: 'bg-yellow-50', next: 'Platinum', nextPoints: 5000 },
        platinum: { color: 'text-blue-600', bg: 'bg-blue-50', next: 'Maxed', nextPoints: 0 }
    };

    const currentTier = tiers[loyalty?.tier || 'bronze'];

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="p-6 bg-gradient-to-br from-blue-600 to-indigo-700 text-white">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-white/20 rounded-2xl">
                            <TrophyIcon className="h-8 w-8" />
                        </div>
                        <div>
                            <p className="text-blue-100 text-sm font-medium">Available Points</p>
                            <h3 className="text-3xl font-bold">{loyalty?.points || 0} PTS</h3>
                        </div>
                    </div>
                    <div className="mt-6 pt-6 border-t border-white/10">
                        <div className="flex justify-between text-sm mb-2">
                            <span>Progress to {currentTier.next}</span>
                            <span>{loyalty?.points || 0} / {currentTier.nextPoints}</span>
                        </div>
                        <div className="w-full bg-white/20 rounded-full h-2">
                            <div
                                className="bg-white h-2 rounded-full transition-all duration-1000"
                                style={{ width: `${Math.min(((loyalty?.points || 0) / currentTier.nextPoints) * 100, 100)}%` }}
                            ></div>
                        </div>
                    </div>
                </Card>

                <Card className="p-6">
                    <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <StarIcon className="h-5 w-5 text-yellow-500" />
                        Membership Tier
                    </h4>
                    <div className={`flex flex-col items-center justify-center p-4 rounded-2xl ${currentTier.bg}`}>
                        <div className={`text-4xl capitalize font-black ${currentTier.color}`}>
                            {loyalty?.tier}
                        </div>
                        <p className="text-gray-600 text-sm mt-2">Active Member since 2024</p>
                    </div>
                </Card>

                <Card className="p-6">
                    <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <GiftIcon className="h-5 w-5 text-pink-500" />
                        Quick Rewards
                    </h4>
                    <div className="space-y-3">
                        <button className="w-full flex items-center justify-between p-3 border rounded-xl hover:bg-gray-50 transition-colors">
                            <div className="flex items-center gap-3">
                                <TicketIcon className="h-5 w-5 text-gray-400" />
                                <span className="text-sm font-medium">10% Off Home Insurance</span>
                            </div>
                            <span className="text-xs font-bold text-primary-600">200 PTS</span>
                        </button>
                        <button className="w-full flex items-center justify-between p-3 border rounded-xl hover:bg-gray-50 transition-colors">
                            <div className="flex items-center gap-3">
                                <TicketIcon className="h-5 w-5 text-gray-400" />
                                <span className="text-sm font-medium">Free Vehicle Assessment</span>
                            </div>
                            <span className="text-xs font-bold text-primary-600">500 PTS</span>
                        </button>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default LoyaltyStatus;
