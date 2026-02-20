import React, { useState } from "react";
import { Link } from "react-router-dom";
import Button from "../../components/common/Button";
import {
    ClipboardDocumentCheckIcon,
    CameraIcon,
    ClockIcon,
    CheckBadgeIcon,
    ChevronDownIcon,
    ShieldExclamationIcon,
    PhoneIcon
} from "@heroicons/react/24/outline";
import { motion, AnimatePresence } from "framer-motion";
import ChatWidget from "../../components/features/ChatWidget";

const ClaimsInfoPage = () => {
    const [openFaq, setOpenFaq] = useState(0);

    const steps = [
        {
            id: 1,
            title: "Report Incident",
            desc: "Log in to your portal and file a claim immediately after the incident. Early reporting speeds up the process.",
            icon: ClipboardDocumentCheckIcon
        },
        {
            id: 2,
            title: "Upload Evidence",
            desc: "Take clear photos of damage, gather police reports, and upload digital copies securely.",
            icon: CameraIcon
        },
        {
            id: 3,
            title: "Fast Assessment",
            desc: "Our AI-assisted claim officers will review your submission and assess the damage within hours.",
            icon: ClockIcon
        },
        {
            id: 4,
            title: "Approval & Payout",
            desc: "Once approved, you will receive your payout directly to your linked bank account instantly.",
            icon: CheckBadgeIcon
        }
    ];

    const faqs = [
        { q: "How long does it take to process a claim?", a: "Simple claims with complete documentation are typically processed within 48 hours. Complex cases involving third parties or extensive damage may take up to 7 business days." },
        { q: "What documents do I need to prepare?", a: "Generally, you'll need your policy number, a detailed incident description, a police report (mandatory for road accidents), clear photos of the damage from multiple angles, and a valid ID." },
        { q: "Can I track my claim status?", a: "Yes! Log in to your Tsehay Dashboard and navigate to the 'Claims' tab to see real-time, step-by-step updates on your claim progress." },
        { q: "What if my claim is rejected?", a: "If a claim is rejected, you will receive a detailed report explaining the reasons based on your policy terms. You have the right to appeal the decision by providing additional evidence within 30 days." }
    ];

    return (
        <div className="bg-secondary-50 dark:bg-secondary-950 min-h-screen pb-12 font-sans transition-colors duration-500 overflow-hidden">
            <div className="absolute top-0 w-full z-40">

            </div>

            {/* Hero Section */}
            <section className="relative py-20 lg:pt-48 lg:pb-32 bg-white dark:bg-secondary-950 text-secondary-950 dark:text-white overflow-hidden border-b border-secondary-100 dark:border-secondary-900">
                <div className="absolute inset-0 bg-primary-500/5 pointer-events-none"></div>
                <div className="absolute top-0 right-0 w-2/3 h-full bg-accent-500/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <span className="inline-flex items-center gap-2 bg-secondary-100 dark:bg-white/10 backdrop-blur-xl border border-secondary-200 dark:border-white/20 rounded-full px-4 py-2 text-[12px] font-bold text-primary-600 dark:text-accent-400 uppercase tracking-[1.5px] mb-8 shadow-sm">
                            <ShieldExclamationIcon className="h-4 w-4" />
                            Smart Claims Processing
                        </span>
                        <h1 className="text-5xl md:text-7xl font-display font-extrabold tracking-tight mb-6 text-secondary-950 dark:text-white">
                            Hassle-Free <span className="text-primary-600 dark:text-accent-400 italic">Recovery.</span>
                        </h1>
                        <p className="text-xl text-secondary-600 dark:text-primary-200 max-w-2xl mx-auto leading-relaxed font-medium mb-10">
                            We know accidents are stressful. That's why we've made our claims process entirely digital, completely transparent, and incredibly fast.
                        </p>
                        <div className="flex flex-wrap justify-center gap-6">
                            <Link to="/dashboard/claims/new">
                                <button className="btn-accent h-16 px-10 text-lg shadow-xl shadow-accent-500/20">File a Claim Now</button>
                            </Link>
                            <Link to="/dashboard/claims">
                                <Button variant="outline" size="lg" className="h-16 px-10 text-lg border-secondary-200 text-secondary-900 dark:text-white hover:bg-secondary-100 glass-card">Track Status</Button>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Steps Section */}
            <section className="py-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
                <div className="text-center mb-20">
                    <span className="text-accent-600 font-extrabold uppercase tracking-[3px] text-xs">Process</span>
                    <h2 className="text-4xl md:text-5xl font-display font-extrabold text-primary-900 dark:text-white mt-4">Transparent Workflow</h2>
                </div>

                <div className="grid md:grid-cols-4 gap-12 relative">
                    {/* Connector Line (Desktop) */}
                    <div className="hidden md:block absolute top-12 left-10 right-10 h-0.5 bg-gradient-to-r from-secondary-200 via-primary-300 to-secondary-200 dark:from-secondary-800 dark:via-primary-800 dark:to-secondary-800 z-0"></div>

                    {steps.map((step, idx) => (
                        <motion.div
                            key={step.id}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.15 }}
                            className="relative text-center group"
                        >
                            <div className="w-24 h-24 mx-auto glass-card bg-white dark:bg-secondary-900 rounded-[2rem] flex items-center justify-center border-2 border-primary-100 dark:border-primary-900 mb-8 relative z-10 group-hover:-translate-y-2 group-hover:shadow-premium-hover group-hover:border-primary-400 transition-all duration-300">
                                <step.icon className="h-10 w-10 text-primary-600 dark:text-primary-400" />
                                <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-accent-500 text-white font-black flex items-center justify-center border-4 border-secondary-50 dark:border-secondary-950 shadow-sm">
                                    {step.id}
                                </div>
                            </div>
                            <h3 className="text-xl font-bold text-primary-900 dark:text-white mb-4 font-display">{step.title}</h3>
                            <p className="text-secondary-600 dark:text-secondary-400 text-sm leading-relaxed font-medium px-2">{step.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* FAQ & Support Contact */}
            <section className="py-24 bg-white dark:bg-secondary-900 border-t border-secondary-100 dark:border-secondary-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-12 gap-16 items-start">
                        {/* FAQ Left */}
                        <div className="lg:col-span-7 space-y-8">
                            <div>
                                <h2 className="text-3xl font-display font-extrabold text-primary-900 dark:text-white mb-2">Frequently Asked Questions</h2>
                                <p className="text-secondary-500 dark:text-secondary-400 font-medium">Everything you need to know about getting your claim settled quickly.</p>
                            </div>

                            <div className="space-y-4">
                                {faqs.map((faq, i) => (
                                    <div key={i} className="glass-panel bg-secondary-50/50 dark:bg-secondary-800/30 border border-secondary-200 dark:border-secondary-700 rounded-2xl overflow-hidden shadow-sm transition-all hover:border-primary-300 dark:hover:border-primary-700">
                                        <button
                                            onClick={() => setOpenFaq(openFaq === i ? null : i)}
                                            className="w-full flex justify-between items-center p-6 text-left focus:outline-none"
                                        >
                                            <h4 className="font-bold text-lg text-primary-900 dark:text-white pr-8">{faq.q}</h4>
                                            <ChevronDownIcon className={`w-5 h-5 text-secondary-400 transition-transform duration-300 flex-shrink-0 ${openFaq === i ? 'rotate-180 text-primary-500' : ''}`} />
                                        </button>
                                        <AnimatePresence>
                                            {openFaq === i && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: "auto", opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.3 }}
                                                    className="overflow-hidden"
                                                >
                                                    <div className="p-6 pt-0 text-secondary-600 dark:text-secondary-400 font-medium leading-relaxed border-t border-secondary-100 dark:border-secondary-700 mt-2">
                                                        {faq.a}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Emergency Contact Right */}
                        <div className="lg:col-span-5">
                            <div className="glass-card bg-primary-700 rounded-[2.5rem] p-10 text-white relative overflow-hidden shadow-premium hover:shadow-neon transition-shadow duration-500">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-status-error/20 rounded-full blur-[80px]"></div>

                                <div className="relative z-10">
                                    <div className="w-16 h-16 bg-white/10 rounded-[1.5rem] flex items-center justify-center mb-8 backdrop-blur-md border border-white/20">
                                        <PhoneIcon className="w-8 h-8 text-status-error" />
                                    </div>
                                    <h3 className="text-3xl font-display font-bold mb-4">Emergency Assistance</h3>
                                    <p className="text-primary-100 font-medium leading-relaxed mb-8">
                                        Are you currently at a scene of an accident? Call our 24/7 hotline immediately for real-time guidance and towing dispatch.
                                    </p>

                                    <div className="bg-white/5 rounded-2xl p-6 border border-white/10 text-center mb-6">
                                        <span className="text-[10px] font-bold tracking-widest text-primary-300 uppercase block mb-2">Toll-Free Hotline</span>
                                        <a href="tel:8054" className="text-5xl font-black tracking-tight hover:text-accent-400 transition-colors">8054</a>
                                    </div>

                                    <Button className="w-full h-14 bg-white text-primary-900 hover:bg-secondary-100 font-bold text-lg">
                                        Call Assistance Now
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <ChatWidget />
        </div>
    );
};

export default ClaimsInfoPage;
