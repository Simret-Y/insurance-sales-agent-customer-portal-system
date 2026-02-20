import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { clsx } from "clsx";
import { motion, AnimatePresence } from "framer-motion";
import {
    HomeIcon,
    DocumentTextIcon,
    ClipboardDocumentCheckIcon,
    CurrencyDollarIcon,
    UserGroupIcon,
    ChartBarIcon,
    BellIcon,
    Cog6ToothIcon,
    ArrowLeftOnRectangleIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    ShieldCheckIcon,
    EnvelopeIcon,
    GlobeAltIcon,
    Squares2X2Icon
} from "@heroicons/react/24/outline";
import logo from "../../assets/logo.svg";
import tiscLogo from "../../assets/TISc_Logo.png";
import api, { BASE_URL } from "../../services/api";

const Sidebar = ({ collapsed, setCollapsed, isMobile = false }) => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    const getLinks = (role) => {
        const common = [
            { name: "Overview", path: "/dashboard", icon: Squares2X2Icon },
            { name: "Inbox", path: "/dashboard/notifications", icon: BellIcon },
        ];

        const publicLinks = [
            { name: "Main Website", path: "/", icon: GlobeAltIcon, secondary: true },
        ];

        const currentRole = role?.toLowerCase();

        if (currentRole === "customer") {
            return [
                ...common,
                { name: "My Policies", path: "/dashboard/policies", icon: DocumentTextIcon },
                { name: "My Claims", path: "/dashboard/claims", icon: ClipboardDocumentCheckIcon },
                { name: "Payments", path: "/dashboard/payments", icon: CurrencyDollarIcon },
                { name: "Reports", path: "/dashboard/reports", icon: ChartBarIcon },
                ...publicLinks
            ];
        }

        if (currentRole === "agent") {
            return [
                ...common,
                { name: "Clients", path: "/dashboard/clients", icon: UserGroupIcon },
                { name: "New Policy", path: "/dashboard/policies/new", icon: DocumentTextIcon },
                { name: "Policies", path: "/dashboard/policies", icon: ChartBarIcon },
                ...publicLinks
            ];
        }

        if (currentRole === "admin") {
            return [
                ...common,
                { name: "Team Members", path: "/dashboard/users", icon: UserGroupIcon },
                { name: "Policy Desk", path: "/dashboard/policies", icon: DocumentTextIcon },
                { name: "Claims Management", path: "/dashboard/claims", icon: ClipboardDocumentCheckIcon },
                { name: "Reports", path: "/dashboard/reports", icon: ChartBarIcon },
                { name: "Newsletter", path: "/dashboard/newsletter", icon: EnvelopeIcon },
                ...publicLinks
            ];
        }

        if (currentRole === "claim_officer") {
            return [
                ...common,
                { name: "Active Queue", path: "/dashboard/work-queue", icon: ClipboardDocumentCheckIcon },
                { name: "Claims Audit", path: "/dashboard/claims", icon: DocumentTextIcon },
                { name: "Performance", path: "/dashboard/reports", icon: ChartBarIcon },
                ...publicLinks
            ];
        }

        if (currentRole === "underwriter") {
            return [
                ...common,
                { name: "Risk Engine", path: "/dashboard/risk-assessment", icon: ShieldCheckIcon },
                { name: "Active Policies", path: "/dashboard/policies", icon: DocumentTextIcon },
                ...publicLinks
            ];
        }

        if (currentRole === "finance_manager") {
            return [
                ...common,
                { name: "Finance Hub", path: "/dashboard/finance-hub", icon: CurrencyDollarIcon },
                { name: "Direct Ledger", path: "/dashboard/ledger", icon: DocumentTextIcon },
                { name: "Revenue Reports", path: "/dashboard/reports", icon: ChartBarIcon },
                ...publicLinks
            ];
        }

        return common;
    };

    const links = getLinks(user?.role);

    const actualCollapsed = isMobile ? false : collapsed;

    return (
        <div className="flex flex-col text-white h-screen transition-all duration-300 relative font-sans">
            {/* Toggle Button */}
            {!isMobile && (
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="absolute -right-4 top-24 bg-accent-500 text-white p-1.5 rounded-xl shadow-[0_0_15px_rgba(245,158,11,0.4)] hover:bg-accent-600 z-50 transition-all hover:scale-110 active:scale-95 border border-white/20"
                >
                    {collapsed ? <ChevronRightIcon className="h-4 w-4" /> : <ChevronLeftIcon className="h-4 w-4" />}
                </button>
            )}

            {/* Logo Section */}
            <div className={`h-24 flex items-center ${actualCollapsed ? 'justify-center' : 'px-8'} relative z-10 border-b border-white/5`}>
                <Link to="/" className="flex items-center group">
                    <div className="bg-gradient-to-br from-white to-secondary-200 rounded-xl p-2 shadow-premium group-hover:rotate-6 transition-transform">
                        <img src={tiscLogo} alt="TSEHAY" className="h-8 w-8 object-contain" />
                    </div>
                    {!actualCollapsed && (
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="ml-4 flex flex-col"
                        >
                            <span className="font-display font-black text-xl tracking-tighter leading-none group-hover:text-accent-400 transition-colors">TSEHAY</span>
                            <span className="text-[9px] font-black uppercase tracking-[3px] text-accent-500 mt-1">Portal</span>
                        </motion.div>
                    )}
                </Link>
            </div>

            {/* Navigation Elements */}
            <div className={`flex-1 overflow-y-auto pt-8 custom-scrollbar ${actualCollapsed ? 'px-4' : 'px-6'}`}>
                <nav className="space-y-1.5">
                    {links.map((link) => {
                        const isActive = location.pathname === link.path;
                        const Icon = link.icon;
                        return (
                            <Link
                                key={link.name}
                                to={link.path}
                                className={clsx(
                                    isActive
                                        ? "bg-gradient-to-r from-accent-600 to-accent-500 text-white shadow-lg shadow-accent-600/20 translate-x-1"
                                        : "text-primary-200/70 hover:bg-white/5 hover:text-white",
                                    "group flex items-center py-3.5 rounded-[1.2rem] transition-all duration-300",
                                    actualCollapsed ? "justify-center" : "px-4"
                                )}
                                title={actualCollapsed ? link.name : ""}
                            >
                                <Icon
                                    className={clsx(
                                        isActive ? "text-white" : "text-primary-300/60 group-hover:text-white group-hover:scale-110",
                                        "flex-shrink-0 h-[22px] w-[22px] transition-all duration-300"
                                    )}
                                />
                                {!actualCollapsed && (
                                    <span className="ml-4 text-[14px] font-bold tracking-tight">{link.name}</span>
                                )}
                                {isActive && !actualCollapsed && (
                                    <motion.div
                                        layoutId="active-pill"
                                        className="ml-auto w-1.5 h-6 rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.8)]"
                                    />
                                )}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* Profile Footer Subsection */}
            {!actualCollapsed && (
                <div className="mx-6 mb-6 p-4 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md">
                    <div className="flex items-center mb-6">
                        <div className="h-11 w-11 min-w-[44px] rounded-2xl bg-gradient-premium flex items-center justify-center text-sm font-black shadow-lg overflow-hidden border border-white/20">
                            {user?.profilePicture?.url ? (
                                <img
                                    src={user.profilePicture.url.startsWith('http') ? user.profilePicture.url : `${BASE_URL.replace('/api', '')}${user.profilePicture.url}`}
                                    alt="Profile"
                                    className="h-full w-full object-cover"
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || 'User')}&background=1e1b4b&color=fff&bold=true`;
                                    }}
                                />
                            ) : (
                                user?.fullName?.charAt(0) || "U"
                            )}
                        </div>
                        <div className="ml-4 overflow-hidden">
                            <p className="text-sm font-black text-white truncate leading-none">{user?.fullName?.split(' ')[0]}</p>
                            <p className="text-[10px] text-accent-500 font-extrabold uppercase tracking-widest mt-1.5">Verified User</p>
                        </div>
                    </div>

                    <div className="flex gap-2.5">
                        <Link to="/dashboard/settings" className="flex-grow">
                            <button className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-[11px] font-black uppercase tracking-wider transition-all active:scale-95 border border-white/5">
                                Set
                            </button>
                        </Link>
                        <button
                            onClick={handleLogout}
                            className="p-2.5 rounded-xl bg-status-error/10 hover:bg-status-error/20 text-status-error transition-all active:scale-95 border border-status-error/10"
                        >
                            <ArrowLeftOnRectangleIcon className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            )}

            {actualCollapsed && (
                <div className="p-4 border-t border-white/5 flex flex-col items-center gap-4 mb-6">
                    <button
                        onClick={handleLogout}
                        className="p-3 rounded-2xl bg-status-error/10 hover:bg-status-error/20 text-status-error transition-all"
                    >
                        <ArrowLeftOnRectangleIcon className="h-5 w-5" />
                    </button>
                </div>
            )}
        </div>
    );
};

export default Sidebar;
