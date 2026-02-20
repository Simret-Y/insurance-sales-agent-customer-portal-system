import React, { useState } from "react";
import { Link } from "react-router-dom";
import Button from "../../components/common/Button";
import { CheckIcon, MinusIcon } from "@heroicons/react/24/solid";
import {
    ShieldCheckIcon,
    HomeIcon,
    WrenchIcon,
    HeartIcon,
    BriefcaseIcon,
    UserGroupIcon,
    ArrowRightIcon
} from "@heroicons/react/24/outline";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import LiveTicker from "../../components/features/LiveTicker";
import ChatWidget from "../../components/features/ChatWidget";

const products = [
    {
        id: "motor",
        category: "personal",
        title: "Motor Insurance",
        subtitle: "Comprehensive & Third-party protection",
        price: "Min. 2K Birr/yr",
        icon: UserGroupIcon,
        features: ["Comprehensive Coverage", "Third-party Liability", "Theft & Fire Protection", "Fast Claim Processing"],
        recommended: true
    },
    {
        id: "property",
        category: "personal",
        title: "Home & Property",
        subtitle: "Secure your sanctuary",
        price: "From 3.5K Birr/yr",
        icon: HomeIcon,
        features: ["Fire & Allied Perils", "Burglary Protection", "Natural Disaster Cover", "Temporary Accommodation"],
        recommended: false
    },
    {
        id: "medical",
        category: "personal",
        title: "Health & Accident",
        subtitle: "Personalized wellbeing plans",
        price: "From 1.2K Birr/yr",
        icon: HeartIcon,
        features: ["Inpatient & Outpatient", "Personal Accident (GPA)", "Travel Health Insurance", "Diaspora Health Plans"],
        recommended: false
    },
    {
        id: "engineering",
        category: "business",
        title: "Engineering & CAR",
        subtitle: "Technical risk protection",
        price: "Project Specific",
        icon: WrenchIcon,
        features: ["Contractor's All Risks (CAR)", "Erection All Risks (EAR)", "Machinery Breakdown", "Electronic Equipment"],
        recommended: true
    },
    {
        id: "pecuniary",
        category: "business",
        title: "Bonds & Liability",
        subtitle: "Corporate financial security",
        price: "Custom Quote",
        icon: BriefcaseIcon,
        features: ["Fidelity Guarantee", "Bid & Performance Bonds", "Professional Indemnity", "Cyber Liability"],
        recommended: false
    },
    {
        id: "life",
        category: "both",
        title: "Life & Takaful",
        subtitle: "Long-term legacy planning",
        price: "Flexible",
        icon: ShieldCheckIcon,
        features: ["Term Life Assurance", "Group Life Plans", "Takaful (Islamic)", "Endowment Plans"],
        recommended: false
    }
];

const ProductsPage = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState("personal");

    const filteredProducts = products.filter(p => p.category === activeTab || p.category === "both");

    return (
        <div className="bg-secondary-50 dark:bg-secondary-950 min-h-screen pb-12 font-sans transition-colors duration-500">
            <div className="absolute top-0 w-full z-40">
                <LiveTicker />
            </div>

            {/* Header Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
                <div className="text-center max-w-3xl mx-auto mb-16 relative">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary-500/20 rounded-full blur-[80px] -z-10"></div>
                    <span className="text-accent-600 font-extrabold uppercase tracking-[3px] text-xs">Coverage Options</span>
                    <h1 className="text-5xl font-extrabold text-primary-900 dark:text-white mt-4 mb-6 font-display tracking-tight text-gradient">
                        Insurance Plans Designed for You
                    </h1>
                    <p className="text-xl text-secondary-600 dark:text-secondary-400 font-medium">
                        Choose the perfect coverage to protect what matters most. Transparent pricing, comprehensive protection.
                    </p>
                </div>

                {/* Tabs */}
                <div className="flex justify-center mb-16">
                    <div className="bg-white dark:bg-secondary-900 p-1.5 rounded-full inline-flex shadow-premium border border-secondary-100 dark:border-secondary-800">
                        <button
                            onClick={() => setActiveTab('personal')}
                            className={`px-8 py-3 rounded-full text-sm font-bold transition-all duration-300 ${activeTab === 'personal' ? 'bg-primary-600 text-white shadow-md' : 'text-secondary-600 dark:text-secondary-400 hover:text-primary-600 dark:hover:text-primary-400'}`}
                        >
                            Personal Insurance
                        </button>
                        <button
                            onClick={() => setActiveTab('business')}
                            className={`px-8 py-3 rounded-full text-sm font-bold transition-all duration-300 ${activeTab === 'business' ? 'bg-primary-600 text-white shadow-md' : 'text-secondary-600 dark:text-secondary-400 hover:text-primary-600 dark:hover:text-primary-400'}`}
                        >
                            Business & Corporate
                        </button>
                    </div>
                </div>

                {/* Products Grid */}
                <motion.div layout className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    <AnimatePresence mode="popLayout">
                        {filteredProducts.map((product, idx) => (
                            <motion.div
                                key={product.id}
                                layout
                                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: -20 }}
                                transition={{ duration: 0.3 }}
                                className="h-full"
                            >
                                <div className={`h-full flex flex-col relative glass-card p-[1px] rounded-[2rem] overflow-hidden group ${product.recommended ? 'bg-gradient-to-b from-primary-500 to-transparent' : 'bg-transparent'}`}>
                                    <div className="h-full flex flex-col bg-white dark:bg-secondary-900 rounded-[2rem] p-8 relative z-10">
                                        {/* Background Decor */}
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50 dark:bg-primary-900/20 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>

                                        {product.recommended && (
                                            <div className="absolute top-0 right-0 bg-primary-600 text-white text-[10px] font-black tracking-widest px-4 py-1.5 rounded-bl-[2rem] uppercase shadow-md">
                                                Most Popular
                                            </div>
                                        )}

                                        <div className="flex-grow">
                                            <div className="w-14 h-14 rounded-2xl bg-secondary-50 dark:bg-secondary-800 flex items-center justify-center text-primary-600 dark:text-primary-400 mb-6 shadow-sm">
                                                <product.icon className="h-7 w-7" />
                                            </div>
                                            <h3 className="text-2xl font-bold text-primary-900 dark:text-white font-display">{product.title}</h3>
                                            <p className="text-secondary-500 dark:text-secondary-400 mt-2 font-medium">{product.subtitle}</p>

                                            <div className="mt-8 mb-8 border-b border-secondary-100 dark:border-secondary-800 pb-8">
                                                <span className="text-accent-600 font-bold uppercase tracking-widest text-[10px] block mb-2">Estimated Price</span>
                                                <span className="text-3xl font-black text-primary-900 dark:text-white leading-none">{product.price.split('/')[0]}<span className="text-sm text-secondary-400 font-medium">/{product.price.split('/')[1] || 'term'}</span></span>
                                            </div>

                                            <ul className="space-y-4 mb-8">
                                                {product.features.map((feature, i) => (
                                                    <li key={i} className="flex items-start text-sm">
                                                        <div className="mt-0.5 w-5 h-5 rounded-full bg-status-success/20 flex items-center justify-center mr-3 flex-shrink-0">
                                                            <CheckIcon className="h-3 w-3 text-status-success" />
                                                        </div>
                                                        <span className="text-secondary-700 dark:text-secondary-300 font-medium">{feature}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <div className="mt-auto pt-4">
                                            <Link to={user ? `/dashboard/policies/new?product=${product.id}` : "/login"} state={{ product: product.id }} className="block">
                                                <button className={`w-full py-4 rounded-xl font-bold transition-all shadow-md group ${product.recommended ? 'bg-primary-600 text-white hover:bg-primary-700' : 'bg-secondary-100 dark:bg-secondary-800 text-secondary-900 dark:text-white hover:bg-secondary-200 dark:hover:bg-secondary-700'}`}>
                                                    <span className="flex items-center justify-center">
                                                        Get Started
                                                        {product.recommended && <ArrowRightIcon className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />}
                                                    </span>
                                                </button>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </motion.div>

                {/* Comparison Table */}
                <div className="mt-32">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-display font-extrabold text-primary-900 dark:text-white">Compare Core Plans</h2>
                        <p className="text-secondary-500 mt-2">At a glance view of what's covered based on Personal tiers.</p>
                    </div>
                    <div className="w-full overflow-x-auto rounded-[2rem] border border-secondary-200 dark:border-secondary-800 shadow-premium">
                        <table className="w-full min-w-[800px] text-left border-collapse bg-white dark:bg-secondary-900 relative">
                            <thead>
                                <tr>
                                    <th className="p-6 bg-secondary-50 dark:bg-secondary-800/50 font-bold text-secondary-900 dark:text-white border-b border-secondary-200 dark:border-secondary-700 rounded-tl-[2rem]">Features</th>
                                    <th className="p-6 bg-secondary-50 dark:bg-secondary-800/50 font-bold text-secondary-900 dark:text-white border-b border-secondary-200 dark:border-secondary-700 text-center">Basic Third-Party</th>
                                    <th className="p-6 bg-primary-50 dark:bg-primary-900/20 font-bold text-primary-900 dark:text-primary-400 border-b border-primary-200 dark:border-primary-800 text-center relative border-x border-primary-100 dark:border-primary-800/50">
                                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-accent-500 text-white text-[9px] font-black tracking-widest px-3 py-1 rounded-full uppercase">Sweet Spot</div>
                                        Standard Comprehensive
                                    </th>
                                    <th className="p-6 bg-secondary-50 dark:bg-secondary-800/50 font-bold text-secondary-900 dark:text-white border-b border-secondary-200 dark:border-secondary-700 text-center rounded-tr-[2rem]">Platinum Protect</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-secondary-100 dark:divide-secondary-800">
                                {[
                                    { name: "Liability to Others", basic: true, standard: true, platinum: true },
                                    { name: "Fire & Theft", basic: false, standard: true, platinum: true },
                                    { name: "Own Damage", basic: false, standard: true, platinum: true },
                                    { name: "Medical Expenses", basic: false, standard: "Limited", platinum: "Full Coverage" },
                                    { name: "Zero Depreciation", basic: false, standard: false, platinum: true },
                                    { name: "24/7 Roadside Assist", basic: false, standard: false, platinum: true },
                                ].map((row, i) => (
                                    <tr key={i} className="hover:bg-secondary-50/50 dark:hover:bg-secondary-800/30 transition-colors">
                                        <td className="p-6 font-medium text-secondary-700 dark:text-secondary-300">{row.name}</td>
                                        <td className="p-6 text-center">
                                            {typeof row.basic === 'boolean' ? (row.basic ? <CheckIcon className="w-5 h-5 text-status-success mx-auto" /> : <MinusIcon className="w-5 h-5 text-secondary-300 dark:text-secondary-600 mx-auto" />) : <span className="text-sm font-medium text-secondary-600 dark:text-secondary-400">{row.basic}</span>}
                                        </td>
                                        <td className="p-6 text-center bg-primary-50/30 dark:bg-primary-900/10 border-x border-primary-50 dark:border-primary-900/20">
                                            {typeof row.standard === 'boolean' ? (row.standard ? <CheckIcon className="w-5 h-5 text-primary-600 dark:text-primary-400 mx-auto" /> : <MinusIcon className="w-5 h-5 text-secondary-300 dark:text-secondary-600 mx-auto" />) : <span className="text-sm font-bold text-primary-700 dark:text-primary-400">{row.standard}</span>}
                                        </td>
                                        <td className="p-6 text-center">
                                            {typeof row.platinum === 'boolean' ? (row.platinum ? <CheckIcon className="w-5 h-5 text-status-success mx-auto" /> : <MinusIcon className="w-5 h-5 text-secondary-300 dark:text-secondary-600 mx-auto" />) : <span className="text-sm font-bold text-secondary-900 dark:text-white">{row.platinum}</span>}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Final CTA Feature Placeholder */}
                <div className="mt-32">
                    <div className="glass-panel bg-white/50 dark:bg-secondary-900/50 rounded-[3rem] p-10 lg:p-16 border border-secondary-200 dark:border-secondary-800 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-500/10 rounded-full blur-[80px]"></div>
                        <div className="md:flex items-center justify-between relative z-10">
                            <div>
                                <h3 className="text-3xl font-display font-extrabold text-primary-900 dark:text-white mb-4">Not sure what you need?</h3>
                                <p className="text-lg text-secondary-600 dark:text-secondary-400 font-medium max-w-xl">Talk to one of our certified agents to find the best plan tailored for your budget and specific risk profile.</p>
                            </div>
                            <div className="mt-8 md:mt-0 flex shrink-0">
                                <Link to="/contact">
                                    <button className="btn-primary h-14 px-8 shadow-premium group/btn">
                                        <span className="flex items-center gap-2">
                                            Consult an Expert
                                            <ArrowRightIcon className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                                        </span>
                                    </button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <ChatWidget />
        </div>
    );
};

export default ProductsPage;
