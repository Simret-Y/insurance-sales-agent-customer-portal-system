import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Button from "../common/Button";
import { Bars3Icon, XMarkIcon, ChevronDownIcon, PhoneIcon, UserIcon, SunIcon, MoonIcon } from "@heroicons/react/24/outline";
import { motion, AnimatePresence } from "framer-motion";
import logo from "../../assets/logo.svg";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "./LanguageSwitcher";

const NAVIGATION_DATA = [
    {
        titleKey: "nav.personal",
        columns: [
            {
                headingKey: "nav.vehicle",
                links: [
                    { nameKey: "nav.auto_insurance", path: "/insurance/auto" },
                    { nameKey: "nav.motorcycle", path: "/insurance/motorcycle" },
                    { nameKey: "nav.yellow_card", path: "/insurance/yellow-card" }
                ]
            },
            {
                headingKey: "nav.property",
                links: [
                    { nameKey: "nav.homeowners", path: "/insurance/home" },
                    { nameKey: "nav.renters", path: "/insurance/renters" },
                    { nameKey: "nav.fire_lightning", path: "/insurance/fire" },
                    { nameKey: "nav.burglary", path: "/insurance/burglary" }
                ]
            },
            {
                headingKey: "nav.life_health",
                links: [
                    { nameKey: "nav.term_life", path: "/insurance/term-life" },
                    { nameKey: "nav.whole_life", path: "/insurance/whole-life" },
                    { nameKey: "nav.health_plans", path: "/insurance/health" },
                    { nameKey: "nav.personal_accident", path: "/insurance/accident" }
                ]
            }
        ]
    },
    {
        titleKey: "nav.commercial",
        columns: [
            {
                headingKey: "nav.general",
                links: [
                    { nameKey: "nav.motor_commercial", path: "/business/auto" },
                    { nameKey: "nav.workers_comp", path: "/business/workers-comp" },
                    { nameKey: "nav.group_health", path: "/business/health" },
                    { nameKey: "nav.liability", path: "/business/liability" }
                ]
            },
            {
                headingKey: "nav.engineering_marine",
                links: [
                    { nameKey: "nav.engineering_car", path: "/insurance/engineering" },
                    { nameKey: "nav.marine_cargo", path: "/insurance/marine-cargo" },
                    { nameKey: "nav.inland_transit", path: "/insurance/inland-transit" },
                    { nameKey: "nav.plate_glass", path: "/insurance/plate-glass" }
                ]
            },
            {
                headingKey: "nav.financial_bonds",
                links: [
                    { nameKey: "nav.fidelity_guarantee", path: "/insurance/fidelity" },
                    { nameKey: "nav.performance_bond", path: "/insurance/bonds" },
                    { nameKey: "nav.money_insurance", path: "/insurance/money" },
                    { nameKey: "nav.cyber_liability", path: "/business/cyber" }
                ]
            }
        ]
    }
];

const MegaNavbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useTranslation();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [hoveredTab, setHoveredTab] = useState(null);
    const [scrolled, setScrolled] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener("scroll", handleScroll);

        // Dark mode setup
        if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            document.documentElement.classList.add('dark');
            setIsDarkMode(true);
        } else {
            document.documentElement.classList.remove('dark');
            setIsDarkMode(false);
        }

        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const toggleDarkMode = () => {
        if (isDarkMode) {
            document.documentElement.classList.remove('dark');
            localStorage.theme = 'light';
            setIsDarkMode(false);
        } else {
            document.documentElement.classList.add('dark');
            localStorage.theme = 'dark';
            setIsDarkMode(true);
        }
    };

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    return (
        <nav className={`fixed top-0 w-full z-50 transition-all duration-300 font-sans ${scrolled ? 'bg-secondary-50/90 dark:bg-secondary-950/90 backdrop-blur-md shadow-premium border-b border-secondary-200/50 dark:border-secondary-800/50' : 'bg-transparent'}`} onMouseLeave={() => setHoveredTab(null)}>
            {/* Top Bar */}
            <div className={`relative z-[60] transition-all duration-300 ${scrolled ? 'h-0 opacity-0 overflow-hidden' : 'h-10 opacity-100 overflow-visible'} bg-transparent text-secondary-950 dark:text-white text-[11px] font-bold tracking-wide ${scrolled ? '' : 'border-b border-white/5'}`}>
                <div className="max-w-7xl mx-auto h-full flex justify-between items-center px-4 sm:px-6 lg:px-8">
                    <div className="flex space-x-6 items-center">
                        <Link to="/" className="hover:text-primary-500 transition-colors uppercase">{t('nav.personal')}</Link>
                        <Link to="/business/home" className="hover:text-primary-500 transition-colors uppercase">{t('nav.commercial')}</Link>
                        <Link to="/company/investors" className="hover:text-primary-500 transition-colors uppercase">{t('nav.investors')}</Link>
                    </div>
                    <div className="flex items-center space-x-6 h-full">
                        <div className="hidden md:flex items-center space-x-4 border-r border-secondary-200 dark:border-white/10 pr-6 h-full">
                            <span className="flex items-center gap-1.5"><PhoneIcon className="h-3 w-3" /> +251 114 705 381</span>
                            <Link to="/management" className="hover:text-primary-500 transition-colors">{t('nav.board_management')}</Link>
                        </div>
                        <div className="flex items-center space-x-4">
                            <button onClick={toggleDarkMode} className="text-white/80 hover:text-primary-500 transition-colors p-1">
                                {isDarkMode ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
                            </button>
                            <LanguageSwitcher desktop={true} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Navbar */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-40">
                <div className={`flex justify-between items-center transition-all duration-300 ${scrolled ? 'h-16' : 'h-24'}`}>
                    {/* Logo */}
                    <Link to="/" className="flex-shrink-0 flex items-center group gap-3">
                        <div className="relative">
                            <img
                                src={logo}
                                alt="Tsehay Insurance"
                                className={`transition-all duration-300 object-contain ${scrolled ? 'h-10' : 'h-14'}`}
                            />
                            {!scrolled && location.pathname === '/' && (
                                <div className="absolute -bottom-1 left-0 w-full h-0.5 bg-accent-500 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300"></div>
                            )}
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden lg:flex items-center h-full ml-12 space-x-1 text-secondary-900 dark:text-white">
                        {NAVIGATION_DATA.map((tab) => (
                            <div
                                key={tab.titleKey}
                                className="h-full flex items-center px-4 relative group cursor-pointer"
                                onMouseEnter={() => setHoveredTab(tab.titleKey)}
                                onClick={() => setHoveredTab(tab.titleKey === hoveredTab ? null : tab.titleKey)}
                            >
                                <span className="text-[14px] font-bold tracking-tight flex items-center transition-all duration-200 group-hover:text-accent-600">
                                    {t(tab.titleKey)}
                                    <ChevronDownIcon className={`ml-1.5 h-3.5 w-3.5 transition-transform duration-300 ${hoveredTab === tab.titleKey ? 'rotate-180' : ''}`} />
                                </span>
                            </div>
                        ))}
                        <Link to="/claims-info" className="px-4 text-[14px] font-bold transition-colors hover:text-accent-600">
                            {t('nav.claims')}
                        </Link>
                        <Link to="/contact" className="px-4 text-[14px] font-bold transition-colors hover:text-accent-600">
                            {t('nav.contact')}
                        </Link>
                    </div>

                    {/* Actions */}
                    <div className="hidden lg:flex items-center space-x-6">
                        {user ? (
                            <div className="flex items-center space-x-4">
                                <Link to="/dashboard" className="flex items-center space-x-3 bg-secondary-50 p-1.5 pr-4 rounded-full border border-secondary-100 hover:bg-white hover:shadow-md transition-all">
                                    <div className="h-8 w-8 rounded-full bg-primary-900 border border-primary-800 overflow-hidden flex items-center justify-center text-white">
                                        {user?.profilePicture?.url ? (
                                            <img src={user.profilePicture.url.startsWith('http') ? user.profilePicture.url : `${process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000'}${user.profilePicture.url}`} alt="Profile" className="h-full w-full object-cover" />
                                        ) : (
                                            <UserIcon className="h-5 w-5" />
                                        )}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[12px] font-bold text-secondary-900 leading-none">{user.fullName?.split(' ')[0]}</span>
                                        <span className="text-[10px] text-accent-600 font-bold uppercase tracking-wider mt-0.5">{t('nav.dashboard')}</span>
                                    </div>
                                </Link>
                                <button onClick={handleLogout} className="text-[13px] font-bold text-secondary-500 hover:text-status-error transition-colors">
                                    {t('nav.logout')}
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center space-x-4">
                                <Link to="/login" className="text-sm font-bold transition-colors text-secondary-700 dark:text-white/80 hover:text-accent-600">
                                    {t('nav.login')}
                                </Link>
                                <Link to="/register">
                                    <Button variant="primary" size="sm" className="shadow-premium">
                                        {t('home.get_quote')}
                                    </Button>
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="lg:hidden">
                        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 transition-colors text-secondary-800 dark:text-white">
                            {mobileMenuOpen ? <XMarkIcon className="h-7 w-7" /> : <Bars3Icon className="h-7 w-7" />}
                        </button>
                    </div>
                </div>

                {/* Mega Menu Dropdown */}
                <AnimatePresence>
                    {hoveredTab && (
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 15 }}
                            transition={{ duration: 0.25, cubicBezier: [0.16, 1, 0.3, 1] }}
                            className="absolute left-0 w-full bg-secondary-50/95 dark:bg-secondary-900/95 backdrop-blur-xl shadow-premium-hover border border-secondary-100 dark:border-secondary-800 rounded-2xl overflow-hidden z-40 mt-1"
                            onMouseEnter={() => setHoveredTab(hoveredTab)}
                            onMouseLeave={() => setHoveredTab(null)}
                        >
                            <div className="max-w-7xl mx-auto px-10 py-12 grid grid-cols-4 gap-12">
                                {NAVIGATION_DATA.find(t => t.titleKey === hoveredTab)?.columns.map((col, idx) => (
                                    <div key={idx} className="space-y-6">
                                        <h3 className="text-[11px] font-extrabold text-secondary-400 uppercase tracking-[2px]">
                                            {t(col.headingKey)}
                                        </h3>
                                        <ul className="space-y-4">
                                            {col.links.map(link => (
                                                <li key={link.nameKey}>
                                                    <Link
                                                        to={link.path}
                                                        className="text-secondary-700 dark:text-secondary-300 hover:text-accent-600 dark:hover:text-accent-400 flex items-center group transition-colors text-[14px] font-medium"
                                                        onClick={() => setHoveredTab(null)}
                                                    >
                                                        <span className="w-0 group-hover:w-2 h-0.5 bg-accent-500 mr-0 group-hover:mr-2 transition-all"></span>
                                                        {t(link.nameKey)}
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                                <div className="bg-primary-900 rounded-2xl p-8 flex flex-col justify-between text-white relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-accent-500/10 rounded-full blur-3xl transition-all group-hover:bg-accent-500/20"></div>
                                    <div className="relative z-10">
                                        <h4 className="text-xl font-display font-bold mb-3">{t('meganav.need_guidance')}</h4>
                                        <p className="text-sm text-white/70 leading-relaxed mb-6">{t('meganav.experts_help')}</p>
                                    </div>
                                    <Link to="/contact" className="relative z-10 inline-flex items-center text-accent-400 font-bold text-sm tracking-wide gap-2 group/btn">
                                        {t('meganav.contact_expert')}
                                        <span className="group-hover/btn:translate-x-1 transition-transform">→</span>
                                    </Link>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, x: "100%" }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: "100%" }}
                        className="lg:hidden fixed inset-0 z-50 bg-secondary-50 dark:bg-secondary-950"
                    >
                        <div className="p-4 flex justify-between items-center border-b border-secondary-100">
                            <img src={logo} alt="Logo" className="h-10" />
                            <button onClick={() => setMobileMenuOpen(false)} className="p-2 text-secondary-800 dark:text-white">
                                <XMarkIcon className="h-7 w-7" />
                            </button>
                        </div>
                        <div className="px-6 py-8 space-y-10 overflow-y-auto max-h-[calc(100vh-80px)]">
                            {NAVIGATION_DATA.map((tab) => (
                                <div key={tab.titleKey}>
                                    <h3 className="font-display font-bold text-2xl text-secondary-900 dark:text-white mb-6">{t(tab.titleKey)}</h3>
                                    <div className="grid grid-cols-1 gap-8 opacity-80 pl-2">
                                        {tab.columns.map((col, idx) => (
                                            <div key={idx}>
                                                <h4 className="text-[10px] font-black text-accent-600 uppercase tracking-widest mb-4">{t(col.headingKey)}</h4>
                                                <ul className="space-y-4">
                                                    {col.links.map(link => (
                                                        <li key={link.nameKey}>
                                                            <Link
                                                                to={link.path}
                                                                className="text-lg font-semibold text-secondary-700 dark:text-secondary-200"
                                                                onClick={() => setMobileMenuOpen(false)}
                                                            >
                                                                {t(link.nameKey)}
                                                            </Link>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                            <div className="pt-6 border-t border-secondary-100 flex flex-col gap-4">
                                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                                    <Button variant="outline" className="w-full">{t('nav.login')}</Button>
                                </Link>
                                <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                                    <Button variant="primary" className="w-full">{t('home.get_quote')}</Button>
                                </Link>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

export default MegaNavbar;
