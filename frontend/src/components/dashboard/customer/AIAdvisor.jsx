import React, { useState, useEffect } from 'react';
import api from '../../../services/api';
import Card from '../../common/Card';
import Button from '../../common/Button';
import { SparklesIcon, ShieldCheckIcon, ChartBarIcon, ArrowRightIcon, ExclamationTriangleIcon, BoltIcon } from '@heroicons/react/24/outline';
import LoadingSpinner from '../../ui/LoadingSpinner';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';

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
                // Demo fallback for preview
                setInsights({
                    recommendations: [
                        { action: "Upgrade Life Coverage", reason: "Recent change in dependent status detected in profile synthesis.", priority: "high" },
                        { action: "Vehicle Telemetry Audit", reason: "Safe driving patterns could unlock a 12% premium discount.", priority: "medium" },
                        { action: "Property Value Reassessment", reason: "Market fluctuations suggest current limits may be insufficient.", priority: "critical" }
                    ],
                    riskProfile: { riskLevel: "Optimized", score: 82 },
                    engagement: { engagementScore: 0.78 }
                });
            } finally {
                setLoading(false);
            }
        };
        fetchInsights();
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center p-20 bg-white rounded-[3rem] border border-secondary-100 shadow-premium">
            <LoadingSpinner message="Consulting Neural Decision Support..." />
        </div>
    );

    return (
        <div className="space-y-10 animate-fade-in">
            {/* Enterprise Header */}
            <div className="bg-primary-900 p-10 md:p-12 rounded-[2.5rem] shadow-premium relative overflow-hidden text-white">
                <div className="absolute top-0 right-0 w-1/3 h-full bg-accent-500/5 blur-[100px] rounded-full pointer-events-none"></div>
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                    <div>
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-3 bg-accent-600 rounded-2xl shadow-xl shadow-accent-600/20">
                                <SparklesIcon className="h-6 w-6 text-white" />
                            </div>
                            <h2 className="text-3xl font-display font-black tracking-tight">AI Augmented <span className="text-accent-400">Advisor</span></h2>
                        </div>
                        <p className="text-primary-100/60 text-xs font-black uppercase tracking-[3px]">Intelligent Portfolio Optimization Engine</p>
                    </div>
                    <div className="flex items-center gap-3 bg-white/5 px-6 py-3 rounded-2xl border border-white/10 backdrop-blur-md">
                        <div className="h-2 w-2 rounded-full bg-accent-400 animate-pulse"></div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-primary-100/80">Neural Link Active</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recommendations Ledger */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between px-6">
                        <h3 className="text-sm font-black text-primary-900 uppercase tracking-[3px] flex items-center gap-3">
                            <BoltIcon className="h-5 w-5 text-accent-600" />
                            Strategic Interventions
                        </h3>
                        <span className="text-[10px] font-black text-secondary-400 uppercase tracking-widest bg-secondary-100 px-3 py-1 rounded-full">{insights?.recommendations?.length} Detected</span>
                    </div>

                    <div className="space-y-4">
                        {insights?.recommendations?.map((rec, i) => (
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                                key={i}
                                className="group bg-white p-8 rounded-[2rem] border border-secondary-100 shadow-premium hover:border-accent-600/20 transition-all"
                            >
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                                    <div className="flex gap-6">
                                        <div className={clsx(
                                            "p-4 rounded-2xl shadow-xl transition-transform group-hover:scale-110",
                                            rec.priority === 'critical' ? 'bg-status-error/10 text-status-error' :
                                                rec.priority === 'high' ? 'bg-status-warning/10 text-status-warning' :
                                                    'bg-primary-50 text-primary-900'
                                        )}>
                                            {rec.priority === 'critical' ? <ExclamationTriangleIcon className="h-6 w-6" /> : <ShieldCheckIcon className="h-6 w-6" />}
                                        </div>
                                        <div>
                                            <p className="font-display font-black text-primary-900 text-lg leading-tight group-hover:text-accent-600 transition-colors uppercase tracking-tight">{rec.action}</p>
                                            <p className="text-secondary-400 font-medium text-sm mt-2 leading-relaxed max-w-lg">{rec.reason}</p>
                                        </div>
                                    </div>
                                    <Button className="bg-primary-900 text-white rounded-xl px-8 h-12 text-[10px] font-black uppercase tracking-widest shadow-xl shadow-primary-900/10 hover:bg-accent-600 transition-all shrink-0">
                                        Execute Action
                                        <ArrowRightIcon className="h-4 w-4 ml-2" />
                                    </Button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Risk and Engagement Audit */}
                <div className="space-y-8">
                    <Card className="p-10 rounded-[3rem] shadow-premium border-none relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary-900/5 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <h3 className="text-sm font-black text-primary-900 uppercase tracking-[3px] mb-10 flex items-center gap-3">
                            <ChartBarIcon className="h-5 w-5 text-accent-600" />
                            Behavioral Audit
                        </h3>

                        <div className="space-y-12">
                            <div className="text-center relative">
                                <div className="inline-flex items-center justify-center w-40 h-40 rounded-[2.5rem] border-[1px] border-secondary-100 bg-secondary-50/50 shadow-inner group-hover:bg-white transition-all">
                                    <div className="text-center">
                                        <div className="text-4xl font-display font-black text-primary-900">{insights?.riskProfile?.riskLevel}</div>
                                        <div className="text-[9px] font-black text-secondary-400 uppercase tracking-[2px] mt-1">Registry Profile</div>
                                    </div>
                                </div>
                                <div className="absolute top-0 right-1/4 h-8 w-8 bg-status-success rounded-xl flex items-center justify-center border-4 border-white shadow-lg">
                                    <ShieldCheckIcon className="h-4 w-4 text-white" />
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="space-y-3">
                                    <div className="flex justify-between items-end">
                                        <span className="text-[10px] font-black text-secondary-400 uppercase tracking-widest">Global Engagement Score</span>
                                        <span className="font-display font-black text-primary-900 text-2xl">{Math.round((insights?.engagement?.engagementScore || 0) * 100)}<span className="text-sm ml-0.5 text-secondary-300">%</span></span>
                                    </div>
                                    <div className="w-full bg-secondary-100/50 p-1 rounded-full h-4 overflow-hidden border border-secondary-50 shadow-inner">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${(insights?.engagement?.engagementScore || 0) * 100}%` }}
                                            className="bg-primary-900 h-full rounded-full shadow-lg shadow-primary-900/10"
                                        ></motion.div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-secondary-50/50 p-6 rounded-2xl border border-secondary-100 text-center">
                                        <div className="text-lg font-black text-primary-900">{insights?.riskProfile?.score || 82}</div>
                                        <div className="text-[8px] font-black text-secondary-400 uppercase tracking-widest">Policy Integrity</div>
                                    </div>
                                    <div className="bg-secondary-50/50 p-6 rounded-2xl border border-secondary-100 text-center">
                                        <div className="text-lg font-black text-primary-900">Alpha</div>
                                        <div className="text-[8px] font-black text-secondary-400 uppercase tracking-widest">User Tier</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Card>

                    <div className="bg-accent-600 p-10 rounded-[3.5rem] shadow-premium text-white relative overflow-hidden group hover:bg-accent-700 transition-all">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-3xl group-hover:scale-150 transition-transform"></div>
                        <h4 className="text-xl font-display font-black mb-4 relative z-10 leading-tight">Neural Optimizer <br />is active.</h4>
                        <p className="text-accent-100/60 text-xs font-medium leading-relaxed mb-8 relative z-10">Your registry is being monitored in real-time to identify premium reduction triggers.</p>
                        <Button className="w-full bg-white text-accent-600 rounded-2xl h-14 font-black uppercase tracking-widest text-[10px] shadow-2xl relative z-10">
                            Neural Diagnostics
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AIAdvisor;

