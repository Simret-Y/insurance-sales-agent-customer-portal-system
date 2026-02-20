import React from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
    SunIcon,
    RocketLaunchIcon,
    EyeIcon,
    ClockIcon,
    UserGroupIcon,
    GlobeAltIcon,
    ShieldCheckIcon,
    CheckBadgeIcon,
    ArrowRightIcon
} from "@heroicons/react/24/outline";
import ChatWidget from "../../components/features/ChatWidget";

const AboutPage = () => {
    const { scrollYProgress } = useScroll();
    const y1 = useTransform(scrollYProgress, [0, 1], [0, 200]);
    const y2 = useTransform(scrollYProgress, [0, 1], [0, -150]);

    const stats = [
        { label: "Years of Trust", val: "14+", icon: ClockIcon, color: "text-accent-500" },
        { label: "Branch Network", val: "43", icon: GlobeAltIcon, color: "text-primary-500" },
        { label: "Expert Staff", val: "369+", icon: UserGroupIcon, color: "text-accent-400" },
        { label: "Happy Clients", val: "50K+", icon: ShieldCheckIcon, color: "text-primary-400" },
    ];

    const coreValues = [
        { title: "Reliable Service", desc: "Always prompt and dependable.", icon: RocketLaunchIcon },
        { title: "Utmost Respect", desc: "Dignity in every interaction.", icon: ShieldCheckIcon },
        { title: "Teamwork", desc: "Collaboration is our foundation.", icon: UserGroupIcon },
        { title: "Integrity", desc: "Fairness and total honesty.", icon: CheckBadgeIcon },
        { title: "Promise-keeping", desc: "Commitment to our word.", icon: ShieldCheckIcon },
        { title: "Confidentiality", desc: "Your data is safe with us.", icon: GlobeAltIcon },
        { title: "Dynamism", desc: "Creative and always evolving.", icon: SunIcon },
        { title: "Social Good", desc: "Responsibility to our society.", icon: RocketLaunchIcon },
    ];

    return (
        <div className="bg-secondary-50 dark:bg-secondary-950 min-h-screen pb-12 font-sans transition-colors duration-500 overflow-hidden">


            {/* Hero Section */}
            <section className="relative min-h-[70vh] flex items-center bg-primary-600 text-white overflow-hidden pt-48">
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none"></div>
                <div className="absolute inset-0">
                    <motion.div style={{ y: y1 }} className="absolute -top-[20%] -right-1/4 w-[800px] h-[800px] bg-accent-600/10 rounded-full blur-[120px]" />
                    <motion.div style={{ y: y2 }} className="absolute -bottom-[20%] -left-1/4 w-[600px] h-[600px] bg-primary-600/20 rounded-full blur-[100px]" />
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                    >
                        <span className="inline-block bg-white/10 backdrop-blur-xl border border-white/20 rounded-full px-5 py-2 text-[12px] font-black uppercase tracking-[3px] text-accent-400 mb-8 shadow-premium">
                            Legacy Since 2012
                        </span>
                        <h1 className="text-5xl md:text-8xl font-display font-black tracking-tight mb-8">
                            The Sun Shines <br />
                            <span className="text-transparent bg-clip-text bg-gradient-premium italic">
                                For All.
                            </span>
                        </h1>
                        <p className="text-xl md:text-2xl text-primary-200/80 max-w-3xl mx-auto leading-relaxed font-medium italic">
                            "Building Trust, Securing Futures with integrity, innovation, and excellence."
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Cards (Mission & Vision) */}
            <section className="relative z-20 -mt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-32">
                <div className="grid md:grid-cols-2 gap-8">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="glass-card bg-white/80 dark:bg-secondary-900/80 rounded-[3rem] p-12 border border-secondary-100 dark:border-secondary-800 shadow-premium group"
                    >
                        <div className="w-16 h-16 bg-accent-50 dark:bg-accent-950/30 rounded-2xl flex items-center justify-center mb-8 text-accent-600 group-hover:bg-accent-600 group-hover:text-white transition-all duration-500 shadow-sm">
                            <RocketLaunchIcon className="h-8 w-8" />
                        </div>
                        <h2 className="text-4xl font-display font-extrabold text-primary-900 dark:text-white mb-6">Our Mission</h2>
                        <p className="text-lg text-secondary-600 dark:text-secondary-400 leading-relaxed font-medium">
                            To provide quality and innovative insurance products while maintaining ethical standards, ensuring maximum benefit to policyholders, shareholders, and the society at large.
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="glass-card bg-primary-50/80 dark:bg-primary-900/40 rounded-[3rem] p-12 border border-primary-100 dark:border-primary-800 shadow-premium group"
                    >
                        <div className="w-16 h-16 bg-primary-100 dark:bg-primary-950/40 rounded-2xl flex items-center justify-center mb-8 text-primary-600 group-hover:bg-primary-600 group-hover:text-white transition-all duration-500 shadow-sm">
                            <EyeIcon className="h-8 w-8" />
                        </div>
                        <h2 className="text-4xl font-display font-extrabold text-primary-900 dark:text-white mb-6">Our Vision</h2>
                        <p className="text-lg text-secondary-600 dark:text-secondary-200 leading-relaxed font-medium">
                            To be recognized as one of the top five insurance companies in Ethiopia by 2032 through sustained growth and excellence.
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Stats Bar */}
            <section className="py-24 bg-white dark:bg-secondary-900 transition-colors duration-500">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-12">
                        {stats.map((s, i) => (
                            <motion.div
                                key={i}
                                whileHover={{ scale: 1.05 }}
                                className="text-center space-y-3"
                            >
                                <div className="flex justify-center">
                                    <s.icon className={`w-10 h-10 ${s.color}`} />
                                </div>
                                <div className="text-5xl font-black text-primary-600 dark:text-white font-display tracking-tight text-gradient">{s.val}</div>
                                <div className="text-sm font-bold text-secondary-500 uppercase tracking-widest">{s.label}</div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Our Story / Legacy */}
            <section className="py-32 overflow-hidden relative">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-24 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="relative"
                        >
                            <div className="absolute -inset-10 bg-accent-500/10 rounded-full blur-[100px] animate-pulse-slow"></div>
                            <div className="relative rounded-[3rem] overflow-hidden shadow-premium aspect-square bg-white dark:bg-secondary-800 p-2 border border-secondary-200 dark:border-secondary-700">
                                <img
                                    src="https://images.unsplash.com/photo-1573164060897-42b71bbfabcb?q=80&w=2069&auto=format&fit=crop"
                                    alt="Corporate"
                                    className="w-full h-full object-cover rounded-[2.5rem]"
                                />
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: 50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="space-y-8"
                        >
                            <span className="text-accent-600 font-extrabold uppercase tracking-[4px] text-xs">Our History</span>
                            <h2 className="text-4xl md:text-5xl font-display font-black text-primary-900 dark:text-white tracking-tight leading-[1.1]">
                                A Decalogue of <span className="italic text-primary-500">Stability.</span>
                            </h2>
                            <p className="text-lg text-secondary-600 dark:text-secondary-400 leading-relaxed font-medium">
                                Founded on March 28, 2012, by 54 visionary Ethiopian shareholders, Tsehay Insurance started with 10 employees and 15M Birr capital. Today, we've grown into a powerhouse with 43 branches and half a billion Birr in capital.
                            </p>
                            <p className="text-lg text-secondary-600 dark:text-secondary-400 leading-relaxed font-medium">
                                Our upcoming headquarters near Bole Bridge stands as a monumental symbol of our enduring commitment to Ethiopia's future.
                            </p>
                            <div className="flex gap-4">
                                <button className="btn-primary h-14 px-8 group">
                                    Our Full Journey
                                    <ArrowRightIcon className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
                                </button>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Core Values */}
            <section className="py-32 bg-secondary-100 dark:bg-secondary-900/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-20">
                        <span className="text-accent-600 font-extrabold uppercase tracking-[4px] text-xs">Values</span>
                        <h2 className="text-4xl md:text-5xl font-display font-black text-primary-900 dark:text-white mt-4">The DNA of Excellence</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {coreValues.map((v, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.05 }}
                                className="glass-panel bg-white/70 dark:bg-secondary-800/40 p-10 rounded-[2.5rem] border border-secondary-200 dark:border-secondary-700 hover:border-accent-500 transition-all duration-300 group"
                            >
                                <div className="w-12 h-12 bg-primary-50 dark:bg-primary-900/30 rounded-xl flex items-center justify-center text-primary-600 dark:text-primary-400 mb-6 group-hover:bg-primary-600 group-hover:text-white transition-all duration-300">
                                    <v.icon className="w-6 h-6" />
                                </div>
                                <h4 className="text-xl font-bold text-primary-900 dark:text-white mb-2 font-display">{v.title}</h4>
                                <p className="text-secondary-500 dark:text-secondary-400 text-sm font-medium leading-relaxed">{v.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-32 px-4">
                <div className="max-w-7xl mx-auto relative rounded-[4rem] overflow-hidden bg-white dark:bg-secondary-900 p-12 lg:p-24 text-center border border-secondary-100 dark:border-secondary-800 shadow-premium">
                    <div className="absolute inset-0 bg-primary-500/5 dark:bg-primary-900/10 pointer-events-none" />
                    <div className="absolute -top-1/2 left-0 w-full h-full bg-accent-500/5 blur-[150px]" />

                    <div className="relative z-10 space-y-10">
                        <h2 className="text-4xl md:text-6xl font-display font-black text-secondary-950 dark:text-white leading-tight">
                            Experience the <br /> <span className="text-primary-600 dark:text-primary-400">Tsehay Difference.</span>
                        </h2>
                        <div className="flex flex-wrap justify-center gap-6">
                            <button className="btn-accent h-16 px-12 text-lg">Partner With Us</button>
                            <button className="glass-card bg-secondary-50 dark:bg-secondary-800 text-secondary-900 dark:text-white h-16 px-12 text-lg border border-secondary-200 dark:border-secondary-700 hover:bg-secondary-100 transition-all">Download Annual Report</button>
                        </div>
                    </div>
                </div>
            </section>

            <ChatWidget />
        </div>
    );
};

export default AboutPage;
