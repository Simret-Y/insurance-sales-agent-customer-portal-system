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
    GlobeAltIcon
} from "@heroicons/react/24/outline";
import logo from "../../assets/logo.svg";
import api, { BASE_URL } from "../../services/api";

const Sidebar = ({ collapsed, setCollapsed }) => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    const getLinks = (role) => {
        const common = [
            { name: "Overview", path: "/dashboard", icon: HomeIcon },
            { name: "Notifications", path: "/dashboard/notifications", icon: BellIcon },
        ];

        const publicLinks = [
            { name: "Public Site", path: "/", icon: GlobeAltIcon, secondary: true },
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
                { name: "Purchase", path: "/dashboard/policies/new", icon: ChartBarIcon },
                { name: "Policies", path: "/dashboard/policies", icon: DocumentTextIcon },
                { name: "Reports", path: "/dashboard/reports", icon: ChartBarIcon },
                ...publicLinks
            ];
        }

        if (currentRole === "admin") {
            return [
                ...common,
                { name: "Users", path: "/dashboard/users", icon: UserGroupIcon },
                { name: "All Policies", path: "/dashboard/policies", icon: DocumentTextIcon },
                { name: "All Claims", path: "/dashboard/claims", icon: ClipboardDocumentCheckIcon },
                { name: "Reports", path: "/dashboard/reports", icon: ChartBarIcon },
                { name: "Newsletter", path: "/dashboard/newsletter", icon: EnvelopeIcon },
                ...publicLinks
            ];
        }

        if (currentRole === "claim_officer") {
            return [
                ...common,
                { name: "Work Queue", path: "/dashboard/work-queue", icon: ClipboardDocumentCheckIcon },
                { name: "Claims Registry", path: "/dashboard/claims", icon: DocumentTextIcon },
                { name: "Reports", path: "/dashboard/reports", icon: ChartBarIcon },
                ...publicLinks
            ];
        }

        if (currentRole === "underwriter") {
            return [
                ...common,
                { name: "Risk Assessment", path: "/dashboard/risk-assessment", icon: ShieldCheckIcon },
                { name: "Policy Registry", path: "/dashboard/policies", icon: DocumentTextIcon },
                { name: "Claims Audit", path: "/dashboard/claims", icon: ClipboardDocumentCheckIcon },
                { name: "Reports & Insights", path: "/dashboard/reports", icon: ChartBarIcon },
                ...publicLinks
            ];
        }

        if (currentRole === "finance_manager") {
            return [
                ...common,
                { name: "Finance Hub", path: "/dashboard/finance-hub", icon: CurrencyDollarIcon },
                { name: "Ledger", path: "/dashboard/ledger", icon: DocumentTextIcon },
                { name: "Reports", path: "/dashboard/reports", icon: ChartBarIcon },
                ...publicLinks
            ];
        }

        return common;
    };

    const links = getLinks(user?.role);

    return (
        <motion.div
            animate={{ width: collapsed ? 88 : 280 }}
            className="hidden md:flex flex-col bg-primary-900 text-white h-screen sticky top-0 shadow-premium z-30 transition-all duration-300 relative font-sans border-r border-white/5"
        >
            {/* Toggle Button */}
            <button
                onClick={() => setCollapsed(!collapsed)}
                className="absolute -right-3 top-20 bg-accent-600 text-white p-1 rounded-full shadow-lg hover:bg-accent-700 z-50 transition-colors"
            >
                {collapsed ? <ChevronRightIcon className="h-4 w-4" /> : <ChevronLeftIcon className="h-4 w-4" />}
            </button>

            {/* Logo Section */}
            <div className={`h-24 flex items-center ${collapsed ? 'justify-center' : 'px-8'} relative z-10`}>
                <Link to="/" className="flex items-center group">
                    <div className="bg-white rounded-xl p-1.5 shadow-lg group-hover:scale-110 transition-transform">
                        <img src={logo} alt="T" className="h-7 w-7 object-contain" />
                    </div>
                    {!collapsed && (
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="ml-4 flex flex-col"
                        >
                            <span className="font-display font-extrabold text-xl tracking-tight leading-none group-hover:text-accent-400 transition-colors">TSEHAY</span>
                            <span className="text-[10px] font-black uppercase tracking-[2px] text-accent-500 mt-1">Insurance</span>
                        </motion.div>
                    )}
                </Link>
            </div>

            {/* Navigation Elements */}
            <div className="flex-1 overflow-y-auto pt-6 px-4 custom-scrollbar">
                <nav className="space-y-2">
                    {links.map((link) => {
                        const isActive = location.pathname === link.path;
                        const Icon = link.icon;
                        return (
                            <Link
                                key={link.name}
                                to={link.path}
                                className={clsx(
                                    isActive
                                        ? "bg-accent-600 text-white shadow-lg shadow-accent-600/20"
                                        : "text-primary-200 hover:bg-white/5 hover:text-white",
                                    "group flex items-center py-3 rounded-xl transition-all duration-200",
                                    collapsed ? "justify-center" : "px-4"
                                )}
                                title={collapsed ? link.name : ""}
                            >
                                <Icon
                                    className={clsx(
                                        isActive ? "text-white" : "text-primary-300 group-hover:text-white",
                                        "flex-shrink-0 h-5 w-5 transition-colors"
                                    )}
                                />
                                {!collapsed && (
                                    <span className="ml-3.5 text-[14px] font-bold tracking-tight">{link.name}</span>
                                )}
                                {isActive && !collapsed && (
                                    <motion.div
                                        layoutId="active-pill"
                                        className="ml-auto w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_10px_white]"
                                    />
                                )}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* User Profile / Footer Section */}
            <div className="p-4 border-t border-white/5 bg-black/10">
                <div className={clsx("flex items-center", collapsed ? "justify-center" : "px-2")}>
                    <div className="h-10 w-10 min-w-[40px] rounded-xl bg-accent-600 flex items-center justify-center text-sm font-bold shadow-lg overflow-hidden border border-white/10">
                        {user?.profilePicture?.url ? (
                            <img
                                src={`${BASE_URL}${user.profilePicture.url}`}
                                alt="Profile"
                                className="h-full w-full object-cover"
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || 'User')}&background=random`;
                                }}
                            />
                        ) : (
                            user?.fullName?.charAt(0) || "U"
                        )}
                    </div>
                    {!collapsed && (
                        <div className="ml-4 overflow-hidden">
                            <p className="text-sm font-extrabold text-white truncate leading-none">{user?.fullName?.split(' ')[0]}</p>
                            <p className="text-[10px] text-primary-400 font-bold uppercase tracking-wider mt-1.5">{user?.role?.replace('_', ' ')}</p>
                        </div>
                    )}
                </div>

                <div className={`flex gap-2 mt-6 ${collapsed ? 'flex-col items-center' : ''}`}>
                    <Link to="/dashboard/settings" className={collapsed ? '' : 'flex-grow'}>
                        <button className={clsx(
                            "flex items-center justify-center rounded-xl transition-all duration-200 bg-white/5 hover:bg-white/10 text-white border border-white/5",
                            collapsed ? "p-2.5" : "w-full py-2.5 px-4 text-xs font-bold"
                        )}>
                            <Cog6ToothIcon className="h-4 w-4" />
                            {!collapsed && <span className="ml-2">Account Settings</span>}
                        </button>
                    </Link>
                    <button
                        onClick={handleLogout}
                        className={clsx(
                            "flex items-center justify-center rounded-xl bg-status-error/10 hover:bg-status-error/20 text-status-error transition-all border border-status-error/10",
                            collapsed ? "p-2.5 mt-2" : "p-2.5"
                        )}
                        title="Sign Out"
                    >
                        <ArrowLeftOnRectangleIcon className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default Sidebar;
