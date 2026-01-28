import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Button from "../common/Button";
import { Bars3Icon, XMarkIcon, ChevronDownIcon } from "@heroicons/react/24/outline";
import { motion, AnimatePresence } from "framer-motion";
import logo from "../../assets/logo.svg";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "./LanguageSwitcher";

const NAVIGATION_DATA = [
    {
        titleKey: "nav.personal",
        columns: [
            {
                heading: "Vehicle",
                links: [
                    { name: "Auto Insurance", path: "/insurance/auto" },
                    { name: "Motorcycle", path: "/insurance/motorcycle" },
                    { name: "Yellow Card", path: "/insurance/yellow-card" }
                ]
            },
            {
                heading: "Property",
                links: [
                    { name: "Homeowners", path: "/insurance/home" },
                    { name: "Renters", path: "/insurance/renters" },
                    { name: "Fire & Lightning", path: "/insurance/fire" },
                    { name: "Burglary", path: "/insurance/burglary" }
                ]
            },
            {
                heading: "Life & Health",
                links: [
                    { name: "Term Life", path: "/insurance/term-life" },
                    { name: "Whole Life", path: "/insurance/whole-life" },
                    { name: "Health Plans", path: "/insurance/health" },
                    { name: "Personal Accident", path: "/insurance/accident" }
                ]
            }
        ]
    },
    {
        titleKey: "nav.commercial",
        columns: [
            {
                heading: "General",
                links: [
                    { name: "Motor Commercial", path: "/business/auto" },
                    { name: "Workers' Comp", path: "/business/workers-comp" },
                    { name: "Group Health", path: "/business/health" },
                    { name: "Liability", path: "/business/liability" }
                ]
            },
            {
                heading: "Engineering & Marine",
                links: [
                    { name: "Engineering / CAR", path: "/insurance/engineering" },
                    { name: "Marine Cargo", path: "/insurance/marine-cargo" },
                    { name: "Inland Transit", path: "/insurance/inland-transit" },
                    { name: "Plate Glass", path: "/insurance/plate-glass" }
                ]
            },
            {
                heading: "Financial & Bonds",
                links: [
                    { name: "Fidelity Guarantee", path: "/insurance/fidelity" },
                    { name: "Performance Bond", path: "/insurance/bonds" },
                    { name: "Money Insurance", path: "/insurance/money" },
                    { name: "Cyber Liability", path: "/business/cyber" }
                ]
            }
        ]
    }
];

const MegaNavbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [hoveredTab, setHoveredTab] = useState(null);

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    return (
        <nav className="bg-white sticky top-0 z-50 shadow-sm font-sans" onMouseLeave={() => setHoveredTab(null)}>
            {/* Top Bar for "Enterprise" feel */}
            <div className="bg-primary-900 text-white text-xs py-2 px-4">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <div className="flex space-x-4">
                        <Link to="/" className="hover:text-secondary-300">{t('nav.personal')}</Link>
                        <span className="text-gray-400">|</span>
                        <Link to="/business/home" className="hover:text-secondary-300">{t('nav.commercial')}</Link>
                        <span className="text-gray-400">|</span>
                        <Link to="/company/investors" className="hover:text-secondary-300">Investors</Link>
                    </div>
                    <div className="flex items-center space-x-6">
                        <div className="hidden md:flex space-x-4">
                            <span>Call Us: +251 114 705 381</span>
                            <Link to="/management" className="hover:text-secondary-300">Board & Management</Link>
                        </div>
                        <LanguageSwitcher desktop={true} />
                    </div>
                </div>
            </div>

            {/* Main Navbar */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
                <div className="flex justify-between h-20 items-center">
                    {/* Logo */}
                    <Link to="/" className="flex-shrink-0 flex items-center group gap-3">
                        <img
                            src={logo}
                            alt="Tsehay Insurance"
                            className="h-12 w-auto object-contain"
                        />
                    </Link>

                    {/* Desktop Mega Menu */}
                    <div className="hidden lg:flex items-center h-full ml-8">
                        {NAVIGATION_DATA.map((tab) => (
                            <div
                                key={tab.titleKey}
                                className="h-full flex items-center px-4 relative group cursor-pointer"
                                onMouseEnter={() => setHoveredTab(tab.titleKey)}
                                onClick={() => setHoveredTab(tab.titleKey === hoveredTab ? null : tab.titleKey)}
                            >
                                <span className={`text-sm font-semibold tracking-wide flex items-center transition-colors 
                                    ${hoveredTab === tab.titleKey ? 'text-primary-600' : 'text-gray-700 group-hover:text-primary-600'}`}>
                                    {t(tab.titleKey)}
                                    <ChevronDownIcon className={`ml-1 h-3 w-3 transition-transform ${hoveredTab === tab.titleKey ? 'rotate-180' : ''}`} />
                                </span>
                            </div>
                        ))}
                        <Link to="/claims-info" className="px-4 text-sm font-semibold text-gray-700 hover:text-primary-600">
                            {t('nav.claims')}
                        </Link>
                        <Link to="/contact" className="px-4 text-sm font-semibold text-gray-700 hover:text-primary-600">
                            {t('nav.contact')}
                        </Link>
                    </div>

                    {/* Desktop Actions */}
                    <div className="hidden lg:flex items-center space-x-4">
                        <div className="h-8 w-px bg-gray-200 mx-2"></div>
                        {user ? (
                            <div className="flex items-center space-x-4">
                                <Link to="/dashboard" className="flex items-center space-x-2 group">
                                    <div className="h-10 w-10 rounded-full border-2 border-primary-500 overflow-hidden shadow-sm group-hover:shadow-md transition-all">
                                        {user.profilePicture?.url ? (
                                            <img
                                                src={`http://localhost:5000${user.profilePicture.url}`}
                                                alt={user.fullName}
                                                className="h-full w-full object-cover"
                                                onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName)}&background=random`; }}
                                            />
                                        ) : (
                                            <div className="h-full w-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold">
                                                {user.fullName?.charAt(0) || "U"}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-sm font-bold text-gray-900 leading-tight">{user.fullName?.split(' ')[0]}</span>
                                        <span className="text-[10px] text-primary-600 font-bold uppercase tracking-tighter">Dashboard</span>
                                    </div>
                                </Link>
                                <Button onClick={handleLogout} variant="primary" className="text-sm px-5 py-2 h-auto rounded-full bg-red-50 hover:bg-red-100 text-red-600 border-red-100 hover:border-red-200">
                                    Logout
                                </Button>
                            </div>
                        ) : (
                            <div className="flex items-center space-x-3">
                                <Link to="/login">
                                    <span className="text-sm font-semibold text-gray-700 hover:text-primary-600">{t('nav.login')}</span>
                                </Link>
                                <Link to="/register">
                                    <Button className="rounded-full px-6 shadow-md shadow-primary-500/30">Get a Quote</Button>
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="lg:hidden">
                        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-gray-600">
                            {mobileMenuOpen ? <XMarkIcon className="h-8 w-8" /> : <Bars3Icon className="h-8 w-8" />}
                        </button>
                    </div>
                </div>

                {/* Mega Menu Dropdown (Desktop) */}
                <AnimatePresence>
                    {hoveredTab && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            transition={{ duration: 0.2 }}
                            className="absolute left-0 w-full bg-white shadow-xl border-t border-gray-100 rounded-b-2xl overflow-hidden z-40"
                            onMouseEnter={() => setHoveredTab(hoveredTab)}
                            onMouseLeave={() => setHoveredTab(null)}
                        >
                            <div className="max-w-7xl mx-auto px-8 py-10 grid grid-cols-4 gap-8">
                                {NAVIGATION_DATA.find(t => t.titleKey === hoveredTab)?.columns.map((col, idx) => (
                                    <div key={idx}>
                                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
                                            {col.heading}
                                        </h3>
                                        <ul className="space-y-3">
                                            {col.links.map(link => (
                                                <li key={link.name}>
                                                    <Link
                                                        to={link.path}
                                                        className="text-gray-700 hover:text-primary-600 hover:bg-gray-50 block px-2 py-1 rounded-md transition-all text-sm font-medium"
                                                        onClick={() => setHoveredTab(null)}
                                                    >
                                                        {link.name}
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                                {/* Promo Card in Menu */}
                                <div className="bg-gray-50 rounded-xl p-6 flex flex-col justify-between">
                                    <div>
                                        <h4 className="font-bold text-gray-900 mb-2">Need Help?</h4>
                                        <p className="text-sm text-gray-600 mb-4">Our agents are available to assist you with any questions.</p>
                                    </div>
                                    <Link to="/contact" className="text-primary-600 font-bold text-sm hover:underline">Contact Support →</Link>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Mobile Menu (Simplified for now, but expansive) */}
            {mobileMenuOpen && (
                <div className="lg:hidden bg-white border-t border-gray-200 h-screen overflow-y-auto pb-32">
                    <div className="px-4 py-4 space-y-6">
                        <div className="pb-4 border-b border-gray-100">
                            <h4 className="text-xs font-bold text-gray-400 uppercase mb-3">Language</h4>
                            <LanguageSwitcher />
                        </div>
                        {NAVIGATION_DATA.map((tab) => (
                            <div key={tab.titleKey} className="border-b border-gray-100 pb-4">
                                <h3 className="font-bold text-lg text-gray-900 mb-3">{t(tab.titleKey)}</h3>
                                <div className="space-y-4 pl-4">
                                    {tab.columns.map((col, idx) => (
                                        <div key={idx}>
                                            <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">{col.heading}</h4>
                                            <ul className="space-y-2 mb-4">
                                                {col.links.map(link => (
                                                    <li key={link.name}>
                                                        <Link
                                                            to={link.path}
                                                            className="block text-gray-600"
                                                            onClick={() => setMobileMenuOpen(false)}
                                                        >
                                                            {link.name}
                                                        </Link>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </nav>
    );
};

export default MegaNavbar;
