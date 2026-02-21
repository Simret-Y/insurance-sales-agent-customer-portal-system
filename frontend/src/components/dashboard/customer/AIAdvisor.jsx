import React, { useState, useEffect } from 'react';
import api from '../../../services/api';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Card from '../../common/Card';
import Button from '../../common/Button';
import { SparklesIcon, ShieldCheckIcon, ChartBarIcon, ArrowRightIcon, ExclamationTriangleIcon, BoltIcon } from '@heroicons/react/24/outline';
import LoadingSpinner from '../../ui/LoadingSpinner';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';

const AIAdvisor = () => {
    const navigate = useNavigate();
    const [insights, setInsights] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showDiagnostics, setShowDiagnostics] = useState(false);

    useEffect(() => {
        const fetchInsights = async () => {
            try {
                const res = await api.get('/analytics/my-behavior');
                setInsights(res.data);
            } catch (err) {
                console.error("Failed to fetch AI insights", err);
                toast.error("Neural link sync interrupted");
            } finally {
                setLoading(false);
            }
        };
        fetchInsights();
    }, []);

    const executeAction = (link) => {
        if (link) navigate(link);
        else toast.info("Protocol initiation underway...");
    };

    if (loading) return (
        <div className="flex items-center justify-center p-20 bg-white/50 dark:bg-secondary-900/50 backdrop-blur-xl rounded-[3rem] border border-secondary-100 dark:border-secondary-800 shadow-premium">
            <LoadingSpinner message="Consulting Neural Decision Support..." />
        </div>
    );

    return (
        <div className="space-y-10 animate-fade-in relative">
            {/* Enterprise Header */}
            <div className="bg-primary-900 dark:bg-primary-950 p-10 md:p-12 rounded-[2.5rem] shadow-premium relative overflow-hidden text-white">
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
                        <h3 className="text-sm font-black text-primary-900 dark:text-white uppercase tracking-[3px] flex items-center gap-3">
                            <BoltIcon className="h-5 w-5 text-accent-600" />
                            Strategic Interventions
                        </h3>
                        <span className="text-[10px] font-black text-secondary-400 dark:text-secondary-500 uppercase tracking-widest bg-secondary-100 dark:bg-secondary-800 px-3 py-1 rounded-full">{insights?.recommendations?.length || 0} Detected</span>
                    </div>

                    <div className="space-y-4">
                        {insights?.recommendations?.map((rec, i) => (
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                                key={i}
                                className="group bg-white dark:bg-secondary-900 p-8 rounded-[2rem] border border-secondary-100 dark:border-secondary-800 shadow-premium hover:border-accent-600/20 transition-all"
                            >
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                                    <div className="flex gap-6">
                                        <div className={clsx(
                                            "p-4 rounded-2xl shadow-xl transition-transform group-hover:scale-110",
                                            rec.priority === 'critical' ? 'bg-status-error/10 text-status-error' :
                                                rec.priority === 'high' ? 'bg-status-warning/10 text-status-warning' :
                                                    'bg-primary-50 dark:bg-primary-900/50 text-primary-900 dark:text-primary-400'
                                        )}>
                                            {rec.priority === 'critical' ? <ExclamationTriangleIcon className="h-6 w-6" /> : <ShieldCheckIcon className="h-6 w-6" />}
                                        </div>
                                        <div>
                                            <p className="font-display font-black text-primary-900 dark:text-white text-lg leading-tight group-hover:text-accent-600 transition-colors uppercase tracking-tight">{rec.action}</p>
                                            <p className="text-secondary-400 dark:text-secondary-500 font-medium text-sm mt-2 leading-relaxed max-w-lg">{rec.reason}</p>
                                        </div>
                                    </div>
                                    <Button
                                        onClick={() => executeAction(rec.link)}
                                        className="bg-primary-950 dark:bg-accent-600 text-white rounded-xl px-8 h-12 text-[10px] font-black uppercase tracking-widest shadow-xl shadow-primary-900/10 hover:bg-accent-700 transition-all shrink-0"
                                    >
                                        Execute Action
                                        <ArrowRightIcon className="h-4 w-4 ml-2" />
                                    </Button>
                                </div>
                            </motion.div>
                        ))}

                        {(!insights?.recommendations || insights.recommendations.length === 0) && (
                            <div className="text-center py-12 bg-secondary-50 dark:bg-secondary-900/50 rounded-[2rem] border-2 border-dashed border-secondary-200 dark:border-secondary-800">
                                <ShieldCheckIcon className="h-12 w-12 text-secondary-200 dark:text-secondary-700 mx-auto mb-4" />
                                <p className="text-secondary-400 font-black uppercase tracking-widest text-xs">Portfolio in Optimal Configuration</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Risk and Engagement Audit */}
                <div className="space-y-8">
                    <Card className="p-10 rounded-[3rem] shadow-premium border-secondary-100 dark:border-secondary-800 bg-white dark:bg-secondary-900 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary-900/5 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <h3 className="text-sm font-black text-primary-900 dark:text-white uppercase tracking-[3px] mb-10 flex items-center gap-3">
                            <ChartBarIcon className="h-5 w-5 text-accent-600" />
                            Behavioral Audit
                        </h3>

                        <div className="space-y-12">
                            <div className="text-center relative">
                                <div className="inline-flex items-center justify-center w-40 h-40 rounded-[2.5rem] border-[1px] border-secondary-100 dark:border-secondary-800 bg-secondary-50/50 dark:bg-secondary-800 shadow-inner group-hover:bg-white dark:group-hover:bg-secondary-700 transition-all">
                                    <div className="text-center">
                                        <div className="text-2xl lg:text-3xl font-display font-black text-primary-900 dark:text-white uppercase leading-none">{insights?.riskProfile?.riskLevel || 'Optimized'}</div>
                                        <div className="text-[9px] font-black text-secondary-400 dark:text-secondary-500 uppercase tracking-[2px] mt-2">Registry Profile</div>
                                    </div>
                                </div>
                                <div className="absolute top-0 right-1/4 h-8 w-8 bg-status-success rounded-xl flex items-center justify-center border-4 border-white dark:border-secondary-800 shadow-lg">
                                    <ShieldCheckIcon className="h-4 w-4 text-white" />
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="space-y-3">
                                    <div className="flex justify-between items-end">
                                        <span className="text-[10px] font-black text-secondary-400 dark:text-secondary-500 uppercase tracking-widest">Global Engagement Score</span>
                                        <span className="font-display font-black text-primary-900 dark:text-white text-2xl">{Math.round((insights?.engagement?.engagementScore || 0) * 100)}<span className="text-sm ml-0.5 text-secondary-300">%</span></span>
                                    </div>
                                    <div className="w-full bg-secondary-100/50 dark:bg-secondary-800 p-1 rounded-full h-4 overflow-hidden border border-secondary-50 dark:border-secondary-700 shadow-inner">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${(insights?.engagement?.engagementScore || 0) * 100}%` }}
                                            className="bg-primary-900 dark:bg-accent-600 h-full rounded-full shadow-lg shadow-primary-900/10"
                                        ></motion.div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-secondary-50/50 dark:bg-secondary-800 p-6 rounded-2xl border border-secondary-100 dark:border-secondary-700 text-center transition-all hover:border-primary-900 dark:hover:border-accent-600">
                                        <div className="text-lg font-black text-primary-900 dark:text-white">{insights?.riskProfile?.score || 85}</div>
                                        <div className="text-[8px] font-black text-secondary-400 dark:text-secondary-500 uppercase tracking-widest">Policy Integrity</div>
                                    </div>
                                    <div className="bg-secondary-50/50 dark:bg-secondary-800 p-6 rounded-2xl border border-secondary-100 dark:border-secondary-700 text-center transition-all hover:border-primary-900 dark:hover:border-accent-600">
                                        <div className="text-lg font-black text-primary-900 dark:text-white capitalize">{insights?.engagement?.tier || 'Bronze'}</div>
                                        <div className="text-[8px] font-black text-secondary-400 dark:text-secondary-500 uppercase tracking-widest">User Tier</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Card>

                    <div className="bg-accent-600 p-10 rounded-[3.5rem] shadow-premium text-white relative overflow-hidden group hover:bg-accent-700 transition-all cursor-pointer" onClick={() => setShowDiagnostics(true)}>
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-3xl group-hover:scale-150 transition-transform"></div>
                        <h4 className="text-xl font-display font-black mb-4 relative z-10 leading-tight">Neural Optimizer <br />is active.</h4>
                        <p className="text-accent-100/60 text-xs font-medium leading-relaxed mb-8 relative z-10">Your registry is being monitored in real-time to identify premium reduction triggers.</p>
                        <Button
                            onClick={(e) => { e.stopPropagation(); setShowDiagnostics(true); }}
                            className="w-full bg-white text-accent-600 rounded-2xl h-14 font-black uppercase tracking-widest text-[10px] shadow-2xl relative z-10 border-none"
                        >
                            Neural Diagnostics
                        </Button>
                    </div>
                </div>
            </div>

            {/* Diagnostics Modal */}
            <AnimatePresence>
                {showDiagnostics && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowDiagnostics(false)}
                            className="absolute inset-0 bg-primary-950/40 backdrop-blur-md"
                        ></motion.div>
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="bg-white dark:bg-secondary-900 w-full max-w-lg rounded-[3rem] p-10 shadow-premium relative z-10 border border-secondary-100 dark:border-secondary-800"
                        >
                            <h3 className="text-2xl font-display font-black text-primary-900 dark:text-white mb-8 uppercase tracking-tight">Neural Diagnosis</h3>
                            <div className="space-y-6">
                                <p className="text-secondary-500 dark:text-secondary-400 text-sm leading-relaxed">
                                    Our AI has analyzed your portfolio lifecycle across multiple vectors to determine your current risk and engagement benchmarks.
                                </p>

                                <div className="space-y-4">
                                    <h4 className="text-[10px] font-black text-primary-900 dark:text-white uppercase tracking-[3px]">Active Risk Vectors</h4>
                                    <div className="grid grid-cols-1 gap-2">
                                        {insights?.riskProfile?.factors?.map((factor, idx) => (
                                            <div key={idx} className="flex items-center gap-4 p-4 bg-secondary-50 dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700">
                                                <div className="h-2 w-2 rounded-full bg-accent-500"></div>
                                                <span className="text-xs font-bold text-primary-900 dark:text-white uppercase tracking-wider">{factor}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-secondary-100 dark:border-secondary-800 flex justify-between items-center text-[10px] font-black uppercase tracking-[2px] text-secondary-400">
                                    <span>Sync Status: Verified</span>
                                    <span>Build 2.8.4</span>
                                </div>

                                <Button
                                    onClick={() => setShowDiagnostics(false)}
                                    className="w-full bg-primary-900 dark:bg-accent-600 text-white rounded-2xl h-14 font-black uppercase tracking-widest text-[10px]"
                                >
                                    Close Intelligence Report
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AIAdvisor;

