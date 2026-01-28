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
    DevicePhoneMobileIcon,
    StarIcon
} from "@heroicons/react/24/outline";
import { formatCompactNumber } from "../../utils/formatters";

const HomePage = () => {
    const { t } = useTranslation();

    const stats = [
        { 
            label: t('stats.gwp'), 
            val: formatCompactNumber(1396000000), 
            icon: BanknotesIcon 
        },
        { 
            label: t('stats.total_assets'), 
            val: formatCompactNumber(2410000000), 
            icon: ShieldCheckIcon 
        },
        { 
            label: t('stats.paid_up_capital'), 
            val: formatCompactNumber(500000000), 
            icon: StarIcon 
        },
        { 
            label: t('stats.branches'), 
            val: "43", 
            icon: GlobeAltIcon 
        },
    ];

    const values = [
        { 
            title: t('home.reliability'), 
            desc: t('home.reliability_desc'), 
            icon: BoltIcon, 
            color: "bg-blue-100 text-blue-600" 
        },
        { 
            title: t('home.respect'), 
            desc: t('home.respect_desc'), 
            icon: UserGroupIcon, 
            color: "bg-purple-100 text-purple-600" 
        },
        { 
            title: t('home.teamwork'), 
            desc: t('home.teamwork_desc'), 
            icon: ShieldCheckIcon, 
            color: "bg-green-100 text-green-600" 
        },
        { 
            title: t('home.integrity'), 
            desc: t('home.integrity_desc'), 
            icon: StarIcon, 
            color: "bg-yellow-100 text-yellow-600" 
        },
    ];

    return (
        <div className="bg-white overflow-hidden font-sans">
            {/* Hero Section */}
            <section className="relative bg-primary-900 text-white min-h-[90vh] flex items-center">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?q=80&w=2069&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-overlay"></div>
                <div className="absolute inset-0 bg-gradient-to-r from-primary-900 via-primary-900/90 to-transparent"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full pt-20 pb-12">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        {/* Left Content */}
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8 }}
                            className="space-y-6"
                        >
                            <div className="inline-block bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-4 py-1.5 text-sm font-semibold text-secondary-300 mb-2">
                                ✨ {t('home.trusted_provider')}
                            </div>
                            <h1 className="text-5xl md:text-7xl font-bold font-heading leading-tight tracking-tight">
                                {t('home.hero_title')} <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary-400 to-secondary-200">
                                    {t('home.protecting_future')}
                                </span>
                            </h1>
                            <p className="text-xl text-gray-300 max-w-lg leading-relaxed">
                                {t('home.hero_subtitle')}
                            </p>

                            <div className="flex flex-wrap gap-4 pt-4">
                                <Link to="/register">
                                    <Button size="lg" className="h-14 px-8 text-lg shadow-xl shadow-primary-500/20">
                                        {t('home.get_quote')}
                                    </Button>
                                </Link>
                                <Link to="/products">
                                    <Button variant="outline" size="lg" className="h-14 px-8 text-lg border-white text-white hover:bg-white hover:text-primary-900">
                                        {t('home.learn_more')}
                                    </Button>
                                </Link>
                            </div>

                            <div className="pt-8 flex items-center gap-6 text-sm text-gray-400">
                                <div className="flex -space-x-3">
                                    {[1, 2, 3, 4].map(i => (
                                        <div key={i} className="h-10 w-10 rounded-full border-2 border-primary-900 bg-gray-600 overflow-hidden">
                                            <img src={`https://i.pravatar.cc/100?img=${i + 10}`} alt="User" />
                                        </div>
                                    ))}
                                </div>
                                <p>
                                    {t('home.trusted_by')} <span className="text-white font-bold">50,000+</span> {t('home.customers')}
                                </p>
                            </div>
                        </motion.div>

                        {/* Right Content - Calculator */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.4, duration: 0.6 }}
                            className="relative hidden lg:block"
                        >
                            <div className="absolute -inset-4 bg-secondary-500/30 rounded-[30px] blur-2xl"></div>
                            <div className="relative transform scale-90 origin-top-right">
                                <SmartQuoteCalculator />
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="bg-white border-b border-gray-100 relative z-20 -mt-8 mx-4 md:mx-12 rounded-xl shadow-xl p-8 lg:p-12">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-gray-100">
                    {stats.map((stat, idx) => (
                        <div key={idx} className="space-y-2">
                            <stat.icon className="h-8 w-8 text-primary-600 mx-auto opacity-80" />
                            <div className="text-3xl md:text-4xl font-black text-gray-900 font-heading">{stat.val}</div>
                            <div className="text-sm font-bold text-gray-500 uppercase tracking-wide">{stat.label}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Values Section */}
            <section className="py-24 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-3xl mx-auto mb-16">
                        <span className="text-secondary-600 font-bold tracking-wider uppercase text-sm">
                            {t('home.core_values')}
                        </span>
                        <h2 className="text-4xl font-bold text-gray-900 mt-2 mb-4 font-heading">
                            {t('home.sun_shines')}
                        </h2>
                        <p className="text-gray-600 text-lg">
                            {t('home.ethical_standards')}
                        </p>
                    </div>

                    <div className="grid md:grid-cols-4 gap-6">
                        {values.map((feature, idx) => (
                            <motion.div
                                key={idx}
                                whileHover={{ y: -10 }}
                                className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 transition-all hover:shadow-xl group text-center"
                            >
                                <div className={`h-12 w-12 rounded-xl ${feature.color} flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform`}>
                                    <feature.icon className="h-6 w-6" />
                                </div>
                                <h3 className="text-xl font-bold mb-2 text-gray-900 font-heading">{feature.title}</h3>
                                <p className="text-sm text-gray-600 leading-relaxed">{feature.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HomePage;
