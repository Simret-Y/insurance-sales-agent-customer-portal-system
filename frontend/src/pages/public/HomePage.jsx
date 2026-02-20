import React from "react";
import { Link } from "react-router-dom";
import Button from "../../components/common/Button";
import SmartQuoteCalculator from "../../components/features/SmartQuoteCalculator";
import LiveTicker from "../../components/features/LiveTicker";
import ChatWidget from "../../components/features/ChatWidget";
import { motion, useScroll, useTransform } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
    ShieldCheckIcon,
    BoltIcon,
    BanknotesIcon,
    UserGroupIcon,
    GlobeAltIcon,
    CheckBadgeIcon,
    ArrowRightIcon,
    DocumentTextIcon,
    ClockIcon
} from "@heroicons/react/24/outline";

const HomePage = () => {
    const { t } = useTranslation();
    const { scrollYProgress } = useScroll();
    const yTransform = useTransform(scrollYProgress, [0, 1], [0, 200]);

    const stats = [
        { labelKey: "stats.gwp", val: "1.39B+", icon: BanknotesIcon, descKey: "stats.gwp_desc" },
        { labelKey: "stats.total_assets", val: "2.41B+", icon: ShieldCheckIcon, descKey: "stats.total_assets_desc" },
        { labelKey: "stats.paid_up_capital", val: "500M", icon: CheckBadgeIcon, descKey: "stats.paid_up_capital_desc" },
        { labelKey: "stats.branches", val: "43+", icon: GlobeAltIcon, descKey: "stats.branches_desc" },
    ];

    const workflowSteps = [
        { titleKey: "homepage.step_quote_title", descKey: "homepage.step_quote_desc", icon: DocumentTextIcon },
        { titleKey: "home                                  page.step_customize_title", descKey: "homepage.step_customize_desc", icon: BoltIcon },
        { titleKey: "homepage.step_secure_title", descKey: "homepage.step_secure_desc", icon: ShieldCheckIcon },
        { titleKey: "homepage.step_claims_title", descKey: "homepage.step_claims_desc", icon: ClockIcon },
    ];

    return (
        <div className="bg-secondary-50 dark:bg-secondary-950 overflow-hidden font-sans transition-colors duration-500">

            {/* Hero Section */}
            <section className="relative min-h-[80vh] flex items-center bg-primary-950 overflow-hidden">
                {/* Embedded Live Ticker just below the fixed navbar */}
                <div className="absolute top-0 w-full z-40">
                    <LiveTicker />
                </div>

                {/* Background Decor */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <motion.div
                        style={{ y: yTransform }}
                        className="absolute -top-[10%] -right-[10%] w-[50%] h-[50%] rounded-full bg-accent-500/20 blur-[120px]"
                    />
                    <motion.div
                        style={{ y: useTransform(scrollYProgress, [0, 1], [0, -200]) }}
                        className="absolute -bottom-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-primary-500/30 blur-[100px]"
                    />
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
                    <div className="absolute w-full h-full border-[rgba(255,255,255,0.05)] border-[1px] rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 scale-[2] border-dashed animate-spin-slow"></div>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full pt-20 pb-32">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        {/* Left Column */}
                        <motion.div
                            initial={{ opacity: 0, x: -40 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                            className="space-y-8"
                        >
                            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full px-4 py-2 text-[12px] font-bold text-accent-300 uppercase tracking-[1.5px] shadow-[0_0_15px_rgba(45,212,191,0.2)]">
                                <span className="flex h-2 w-2 rounded-full bg-accent-400 animate-pulse-slow"></span>
                                {t('homepage.badge')}
                            </div>

                            <h1 className="text-5xl md:text-7xl font-display font-extrabold text-white leading-[1.1] tracking-tight">
                                {t('homepage.hero_headline_1')} <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-400 to-primary-300 italic">
                                    {t('homepage.hero_headline_2')}
                                </span>
                            </h1>

                            <p className="text-xl text-primary-100/80 max-w-xl leading-relaxed font-medium">
                                {t('homepage.hero_subtitle')}
                            </p>

                            <div className="flex flex-wrap gap-4 pt-4">
                                <Link to="/register">
                                    <button className="btn-accent h-16 px-10 text-lg group flex items-center">
                                        {t('homepage.partner_cta')}
                                        <ArrowRightIcon className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
                                    </button>
                                </Link>
                                <Link to="/products">
                                    <Button variant="outline" size="lg" className="h-16 px-10 text-lg border-white/20 text-white hover:bg-white/10 glass-card !shadow-none">
                                        {t('homepage.explore_policies')}
                                    </Button>
                                </Link>
                            </div>

                            <div className="pt-10 flex items-center gap-8 border-t border-white/10 mt-8 pt-8">
                                <div className="flex -space-x-3">
                                    {[1, 2, 3, 4].map(i => (
                                        <img key={i} className="h-12 w-12 rounded-full border-2 border-primary-950 shadow-lg object-cover" src={`https://i.pravatar.cc/100?img=${i + 30}`} alt="User" />
                                    ))}
                                </div>
                                <div>
                                    <div className="flex items-center gap-1 mb-1">
                                        {[1, 2, 3, 4, 5].map(i => (
                                            <svg key={i} className="w-5 h-5 text-accent-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                                        ))}
                                    </div>
                                    <p className="text-xs font-bold text-white/50 uppercase tracking-widest">{t('homepage.average_rating')}</p>
                                </div>
                            </div>
                        </motion.div>

                        {/* Right Column - Premium Calculator */}
                        <motion.div
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2, duration: 1, ease: [0.16, 1, 0.3, 1] }}
                            className="relative lg:block hidden z-20"
                        >
                            <div className="absolute -inset-10 bg-accent-500/20 rounded-full blur-[100px] animate-pulse"></div>
                            <div className="relative glass-card bg-white/10 dark:bg-secondary-900/40 rounded-[40px] p-3 border border-white/20 shadow-neon">
                                <div className="bg-white dark:bg-secondary-900 rounded-[32px] overflow-hidden shadow-2xl">
                                    <SmartQuoteCalculator />
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Interactive Stats Grid */}
            <section className="relative z-20 -mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="glass-panel bg-white/80 dark:bg-secondary-900/80 rounded-[2.5rem] shadow-premium p-10 lg:p-12">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 divide-y md:divide-y-0 md:divide-x divide-secondary-200 dark:divide-secondary-700">
                        {stats.map((stat, idx) => (
                            <motion.div
                                key={idx}
                                whileHover={{ scale: 1.05 }}
                                className="flex flex-col items-center md:items-start space-y-4 px-6 pt-8 md:pt-0 cursor-default group"
                            >
                                <div className="h-16 w-16 rounded-2xl bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 group-hover:bg-primary-600 group-hover:text-white transition-all duration-300 shadow-md">
                                    <stat.icon className="h-8 w-8" />
                                </div>
                                <div className="space-y-1">
                                    <div className="text-4xl font-extrabold text-primary-900 dark:text-white font-display tracking-tight text-gradient">{stat.val}</div>
                                    <div className="text-sm font-bold text-secondary-500 dark:text-secondary-400 uppercase tracking-wider">{t(stat.labelKey)}</div>
                                    <p className="text-xs text-secondary-400 dark:text-secondary-500 font-medium italic">{t(stat.descKey)}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section className="py-32 bg-white dark:bg-secondary-950 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-1/3 h-full bg-primary-50 dark:bg-primary-900/10 -skew-x-12 transform origin-top right-[-10%]"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center mb-20">
                        <span className="text-accent-600 font-extrabold uppercase tracking-[3px] text-xs">{t('homepage.simplicity_first')}</span>
                        <h2 className="text-4xl md:text-5xl font-display font-extrabold text-primary-900 dark:text-white tracking-tight mt-4">
                            {t('homepage.steps_title')}
                        </h2>
                    </div>

                    <div className="grid md:grid-cols-4 gap-8">
                        {workflowSteps.map((step, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.1 }}
                                className="relative text-center group"
                            >
                                <div className="w-24 h-24 mx-auto rounded-full glass-card bg-secondary-50 dark:bg-secondary-900 flex items-center justify-center mb-6 relative z-10 group-hover:-translate-y-2 transition-transform duration-300">
                                    <step.icon className="w-10 h-10 text-primary-600 dark:text-primary-400" />
                                    <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-accent-500 text-white font-bold flex items-center justify-center border-4 border-white dark:border-secondary-950">
                                        {idx + 1}
                                    </div>
                                </div>
                                <h3 className="text-xl font-bold text-secondary-900 dark:text-white mb-3 font-display">{t(step.titleKey)}</h3>
                                <p className="text-secondary-600 dark:text-secondary-400 text-sm leading-relaxed">{t(step.descKey)}</p>

                                {idx < workflowSteps.length - 1 && (
                                    <div className="hidden md:block absolute top-12 left-[60%] w-full h-0.5 bg-gradient-to-r from-secondary-200 to-transparent dark:from-secondary-700 pointer-events-none"></div>
                                )}
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Newsletter CTA */}
            <section className="py-24 px-4 sm:px-6 lg:px-8 bg-secondary-50 dark:bg-secondary-950 transition-colors duration-500">
                <div className="max-w-7xl mx-auto rounded-[3rem] bg-gradient-premium p-12 lg:p-24 relative overflow-hidden group shadow-premium hover:shadow-neon transition-shadow duration-500">
                    <div className="absolute top-0 right-0 w-1/2 h-full bg-accent-600/10 rotate-12 translate-x-1/2 transition-transform duration-700 group-hover:rotate-6"></div>
                    <div className="relative z-10 text-center space-y-8">
                        <h2 className="text-4xl md:text-6xl font-display font-bold text-accent-400 tracking-tight">
                            {t('homepage.cta_title')}
                        </h2>
                        <p className="text-xl text-accent-100/90 max-w-2xl mx-auto">
                            {t('homepage.cta_subtitle')}
                        </p>
                        <div className="flex flex-wrap justify-center gap-6 pt-6 font-medium">
                            <Link to="/register">
                                <button className="btn-accent h-16 px-12 text-lg shadow-[0_0_20px_rgba(45,212,191,0.4)]">{t('homepage.cta_create_account')}</button>
                            </Link>
                            <Link to="/contact">
                                <Button variant="outline" size="lg" className="h-16 px-12 text-lg border-accent-400/40 text-accent-300 hover:bg-white/10 hover:text-white glass-card transition-all">{t('homepage.cta_talk_agent')}</Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Floating Chat Widget */}
            <ChatWidget />
        </div>
    );
};

export default HomePage;
