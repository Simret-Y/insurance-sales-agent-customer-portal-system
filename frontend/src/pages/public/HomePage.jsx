import React from "react";
import { Link } from "react-router-dom";
import Button from "../../components/common/Button";
import SmartQuoteCalculator from "../../components/features/SmartQuoteCalculator";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
    ShieldCheckIcon,
    BoltIcon,
    BanknotesIcon,
    UserGroupIcon,
    GlobeAltIcon,
    CheckBadgeIcon,
    ArrowRightIcon,
    UsersIcon
} from "@heroicons/react/24/outline";
import { formatCompactNumber } from "../../utils/formatters";

const HomePage = () => {
    const { t } = useTranslation();

    const stats = [
        {
            label: "Gross Written Premium",
            val: "1.39B+",
            icon: BanknotesIcon,
            desc: "Annual growth trajectory"
        },
        {
            label: "Total Assets",
            val: "2.41B+",
            icon: ShieldCheckIcon,
            desc: "Financial strength"
        },
        {
            label: "Paid-up Capital",
            val: "500M",
            icon: CheckBadgeIcon,
            desc: "Market stability"
        },
        {
            label: "Service Points",
            val: "43+",
            icon: GlobeAltIcon,
            desc: "Across Ethiopia"
        },
    ];

    const trustSymbols = [
        { title: "Reliability", desc: "Consistency in service delivery and claim settlement.", icon: BoltIcon },
        { title: "Integrity", desc: "Upholding the highest ethical standards in every transaction.", icon: CheckBadgeIcon },
        { title: "Excellence", desc: "Commitment to providing superior insurance solutions.", icon: ShieldCheckIcon },
    ];

    return (
        <div className="bg-white overflow-hidden font-sans">
            {/* Hero Section */}
            <section className="relative min-h-screen flex items-center bg-primary-900 pt-20">
                {/* Background Decor */}
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-[10%] -right-[10%] w-[50%] h-[50%] rounded-full bg-accent-500/10 blur-[120px]"></div>
                    <div className="absolute -bottom-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-primary-500/20 blur-[100px]"></div>
                    <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-white rounded-full animate-ping opacity-20"></div>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full py-12 md:py-24">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        {/* Left Column */}
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                            className="space-y-8"
                        >
                            <div className="inline-flex items-center gap-2 bg-white/5 backdrop-blur-xl border border-white/10 rounded-full px-4 py-2 text-[12px] font-bold text-accent-400 uppercase tracking-[1px]">
                                <span className="flex h-2 w-2 rounded-full bg-accent-500 animate-pulse"></span>
                                Trusted by 50,000+ Ethiopians
                            </div>

                            <h1 className="text-5xl md:text-7xl font-display font-extrabold text-white leading-[1.1] tracking-tight">
                                Securing Your <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-400 to-accent-200 italic">
                                    Legacy.
                                </span>
                            </h1>

                            <p className="text-xl text-primary-100/70 max-w-xl leading-relaxed font-medium">
                                TSEHAY Insurance provides cutting-edge protection tailored for the modern world. Stability, trust, and excellence in every policy.
                            </p>

                            <div className="flex flex-wrap gap-4 pt-4">
                                <Link to="/register">
                                    <Button size="lg" className="h-16 px-10 text-lg group">
                                        Partner With Us
                                        <ArrowRightIcon className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
                                    </Button>
                                </Link>
                                <Link to="/products">
                                    <Button variant="outline" size="lg" className="h-16 px-10 text-lg border-white/20 text-white hover:bg-white/5">
                                        Explore Policies
                                    </Button>
                                </Link>
                            </div>

                            <div className="pt-10 flex items-center gap-10">
                                <div className="flex -space-x-4">
                                    {[1, 2, 3, 4].map(i => (
                                        <img key={i} className="h-12 w-12 rounded-full border-2 border-primary-900 bg-secondary-800" src={`https://i.pravatar.cc/100?img=${i + 20}`} alt="User" />
                                    ))}
                                </div>
                                <div className="h-10 w-px bg-white/10"></div>
                                <div>
                                    <div className="flex items-center gap-1">
                                        {[1, 2, 3, 4, 5].map(i => (
                                            <span key={i} className="text-accent-500 text-sm">★</span>
                                        ))}
                                    </div>
                                    <p className="text-xs font-bold text-white/50 uppercase tracking-widest mt-1">4.9/5 Average Rating</p>
                                </div>
                            </div>
                        </motion.div>

                        {/* Right Column - Premium Calculator */}
                        <motion.div
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2, duration: 1, ease: [0.16, 1, 0.3, 1] }}
                            className="relative lg:block hidden"
                        >
                            <div className="absolute -inset-10 bg-accent-600/20 rounded-full blur-[100px] animate-pulse"></div>
                            <div className="relative glass-morphism rounded-[40px] p-2 border border-white/10 shadow-3xl">
                                <div className="bg-white rounded-[32px] overflow-hidden shadow-2xl">
                                    <SmartQuoteCalculator />
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Stats Grid */}
            <section className="relative z-20 -mt-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-white rounded-[2.5rem] shadow-premium border border-secondary-100 p-10 lg:p-16">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 divide-y md:divide-y-0 md:divide-x divide-secondary-100">
                        {stats.map((stat, idx) => (
                            <div key={idx} className="flex flex-col items-center md:items-start space-y-4 px-4 pt-8 md:pt-0">
                                <div className="h-14 w-14 rounded-2xl bg-secondary-50 flex items-center justify-center text-primary-900">
                                    <stat.icon className="h-7 w-7" />
                                </div>
                                <div className="space-y-1">
                                    <div className="text-4xl font-extrabold text-primary-900 font-display tracking-tight">{stat.val}</div>
                                    <div className="text-sm font-bold text-secondary-500 uppercase tracking-wider">{stat.label}</div>
                                    <p className="text-xs text-secondary-400 font-medium italic">{stat.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Why Choose Us */}
            <section className="py-32 bg-secondary-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-20 items-center">
                        <div className="relative">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                className="relative z-10 rounded-[40px] overflow-hidden shadow-premium aspect-[4/5] bg-primary-900"
                            >
                                <img src="https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=1974&auto=format&fit=crop" alt="Professional meeting" className="w-full h-full object-cover mix-blend-overlay opacity-40" />
                                <div className="absolute inset-0 bg-gradient-to-t from-primary-900 via-transparent to-transparent"></div>
                                <div className="absolute bottom-12 left-12 right-12">
                                    <h3 className="text-3xl font-display font-bold text-white mb-4 italic">"Protecting what matters most since 2011."</h3>
                                    <p className="text-white/60 font-medium">TSEHAY Insurance S.C.</p>
                                </div>
                            </motion.div>
                            <div className="absolute top-1/2 -right-10 w-64 h-64 bg-accent-500/10 rounded-full blur-3xl"></div>
                        </div>

                        <div className="space-y-12">
                            <div className="space-y-4">
                                <span className="text-accent-600 font-extrabold uppercase tracking-[3px] text-xs">Our Core Values</span>
                                <h2 className="text-4xl md:text-5xl font-display font-extrabold text-primary-900 tracking-tight leading-tight">
                                    Excellence in Every <br /> Detail.
                                </h2>
                                <p className="text-lg text-secondary-600 leading-relaxed font-medium">
                                    We don't just sell policies; we build partnerships for the future. Our commitment to integrity and speed defines our legacy.
                                </p>
                            </div>

                            <div className="space-y-8">
                                {trustSymbols.map((item, idx) => (
                                    <motion.div
                                        key={idx}
                                        whileHover={{ x: 10 }}
                                        className="flex gap-6 items-start group"
                                    >
                                        <div className="h-12 w-12 rounded-xl bg-white shadow-md flex items-center justify-center text-accent-600 group-hover:bg-accent-600 group-hover:text-white transition-all duration-300">
                                            <item.icon className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-bold text-primary-900 mb-1">{item.title}</h4>
                                            <p className="text-secondary-500 leading-relaxed font-medium">{item.desc}</p>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>

                            <div className="pt-6">
                                <Link to="/about">
                                    <Button variant="outline" className="text-primary-900 border-primary-900 hover:bg-primary-900 hover:text-white">
                                        Learn Our Story
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Newsletter CTA */}
            <section className="mb-24 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto rounded-[3rem] bg-primary-900 p-12 lg:p-24 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-1/2 h-full bg-accent-600/5 rotate-12 translate-x-1/2 transition-transform group-hover:rotate-6"></div>
                    <div className="relative z-10 text-center space-y-8">
                        <h2 className="text-4xl md:text-6xl font-display font-bold text-white tracking-tight">
                            Ready to secure your future?
                        </h2>
                        <p className="text-xl text-white/60 max-w-2xl mx-auto">
                            Join thousands of clients who trust Tsehay for their financial peace of mind.
                        </p>
                        <div className="flex flex-wrap justify-center gap-6 pt-6 font-medium">
                            <Link to="/register">
                                <Button size="lg" className="h-16 px-12 text-lg">Create Your Account</Button>
                            </Link>
                            <Link to="/contact">
                                <Button variant="outline" size="lg" className="h-16 px-12 text-lg border-white text-white hover:bg-white/10">Talk to an Agent</Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HomePage;
