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
    EnvelopeIcon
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
            { name: "Public Site", path: "/", icon: HomeIcon, secondary: true },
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
            animate={{ width: collapsed ? 80 : 280 }}
            className="hidden md:flex flex-col bg-[#0f172a] text-gray-300 h-screen sticky top-0 shadow-2xl z-30 transition-all duration-300 relative font-sans"
        >
            {/* Glossy Overlay */}
            <div className="absolute inset-0 bg-white/5 pointer-events-none"></div>

            {/* Toggle Button */}
            <button
                onClick={() => setCollapsed(!collapsed)}
                className="absolute -right-3 top-10 bg-primary-600 text-white p-1 rounded-full shadow-lg hover:bg-primary-500 z-50 border border-[#0f172a]"
            >
                {collapsed ? <ChevronRightIcon className="h-4 w-4" /> : <ChevronLeftIcon className="h-4 w-4" />}
            </button>

            {/* Logo */}
            <div className={`h-20 flex items-center ${collapsed ? 'justify-center' : 'px-6'} border-b border-gray-800 relative z-10`}>
                <div className="bg-white/10 p-2 rounded-lg backdrop-blur-sm">
                    <img src={logo} alt="T" className="h-8 w-8 object-contain" />
                </div>
                {!collapsed && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="ml-3 font-bold text-white tracking-wide"
                    >
                        Tsehay<span className="text-primary-500">Portal</span>
                    </motion.div>
                )}
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto py-6 relative z-10 custom-scrollbar">
                <nav className="space-y-1 px-3">
                    {links.map((link) => {
                        const isActive = location.pathname === link.path;
                        const Icon = link.icon;
                        return (
                            <Link
                                key={link.name}
                                to={link.path}
                                className={clsx(
                                    isActive
                                        ? "bg-primary-600/20 text-white border-l-4 border-primary-500 shadow-[0_0_20px_rgba(234,179,8,0.2)]"
                                        : "text-gray-400 hover:bg-white/5 hover:text-white border-l-4 border-transparent",
                                    "group flex items-center py-3.5 text-sm font-medium rounded-r-xl transition-all mb-1",
                                    collapsed ? "justify-center px-0 rounded-l-xl" : "px-4"
                                )}
                                title={collapsed ? link.name : ""}
                            >
                                <Icon
                                    className={clsx(
                                        isActive ? "text-primary-400" : "text-gray-500 group-hover:text-white",
                                        "flex-shrink-0 h-6 w-6 transition-colors"
                                    )}
                                />
                                {!collapsed && (
                                    <span className="ml-3 truncate">{link.name}</span>
                                )}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* User Profile */}
            <div className="border-t border-gray-800 p-4 bg-black/20 relative z-10">
                <Link to="/dashboard/settings" className="block group mb-4">
                    <div className={clsx("flex items-center", collapsed ? "justify-center" : "")}>
                        <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-primary-500 to-secondary-500 p-0.5 shadow-lg group-hover:scale-105 transition-transform">
                            <div className="h-full w-full rounded-full bg-[#0f172a] flex items-center justify-center text-sm font-bold text-white overflow-hidden">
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
                        </div>
                        {!collapsed && (
                            <div className="ml-3 overflow-hidden">
                                <p className="text-sm font-medium text-white truncate group-hover:text-primary-400 transition-colors">{user?.fullName}</p>
                                <p className="text-xs text-gray-400 truncate capitalize">{user?.role} Account</p>
                            </div>
                        )}
                    </div>
                </Link>

                <div className="flex gap-2">
                    {!collapsed && (
                        <Link to="/dashboard/settings" className="flex-1">
                            <button className="w-full flex items-center justify-center py-2 px-4 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs text-gray-300 transition-colors">
                                <Cog6ToothIcon className="h-4 w-4 mr-2" /> Settings
                            </button>
                        </Link>
                    )}
                    <button
                        onClick={handleLogout}
                        className={clsx(
                            "flex items-center justify-center p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 transition-colors",
                            !collapsed ? "w-auto" : "w-full mt-2"
                        )}
                        title="Logout"
                    >
                        <ArrowLeftOnRectangleIcon className="h-5 w-5" />
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default Sidebar;
