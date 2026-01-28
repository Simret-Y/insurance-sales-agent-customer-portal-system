import React, { useState, useEffect } from 'react';
import api from '../../../services/api';
import Card from '../../common/Card';
import Button from '../../common/Button';
import { SparklesIcon, ShieldCheckIcon, ChartBarIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import LoadingSpinner from '../../ui/LoadingSpinner';

const AIAdvisor = () => {
    const [insights, setInsights] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchInsights = async () => {
            try {
                const res = await api.get('/analytics/my-behavior');
                setInsights(res.data);
            } catch (err) {
                console.error("Failed to fetch AI insights", err);
            } finally {
                setLoading(false);
            }
        };
        fetchInsights();
    }, []);

    if (loading) return <LoadingSpinner message="Consulting AI Advisor..." />;

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <SparklesIcon className="h-8 w-8 text-purple-600" />
                <h2 className="text-2xl font-bold text-gray-900">AI Insurance Advisor</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="col-span-2 p-6 bg-gradient-to-br from-purple-50 to-white border-purple-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <ChartBarIcon className="h-5 w-5 text-purple-600" />
                        Personalized Recommendations
                    </h3>
                    <div className="space-y-4">
                        {insights?.recommendations?.map((rec, i) => (
                            <div key={i} className="bg-white p-4 rounded-xl border border-purple-100 shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex justify-between items-start">
                                    <div className="flex gap-4">
                                        <div className={`p-2 rounded-lg ${rec.priority === 'critical' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                                            <ShieldCheckIcon className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">{rec.action}</p>
                                            <p className="text-sm text-gray-600 mt-1">{rec.reason}</p>
                                        </div>
                                    </div>
                                    <Button size="sm" variant="outline">Learn More</Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                <Card className="p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Risk Profile Analysis</h3>
                    <div className="space-y-6">
                        <div className="text-center">
                            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full border-4 border-green-500 mb-2">
                                <span className="text-2xl font-bold text-green-600">{insights?.riskProfile?.riskLevel}</span>
                            </div>
                            <p className="text-sm text-gray-500">Current Risk Level</p>
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span>Engagement Score</span>
                                <span className="font-bold">{Math.round(insights?.engagement?.engagementScore * 100)}%</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2">
                                <div className="bg-purple-600 h-2 rounded-full" style={{ width: `${insights?.engagement?.engagementScore * 100}%` }}></div>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default AIAdvisor;
