import React from "react";
import Sidebar from "../components/layout/Sidebar";
import { Outlet, Navigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Bars3Icon } from "@heroicons/react/24/outline";
import { BASE_URL } from "../services/api";

const DashboardLayout = () => {
    const { user, loading } = useAuth();
    const [sidebarOpen, setSidebarOpen] = React.useState(false);
    const [collapsed, setCollapsed] = React.useState(false);

    // Helper to get formatted profile image URL
    const getProfileImageUrl = () => {
        if (!user?.profilePicture?.url) return null;
        // If it's already a full URL, return it
        if (user.profilePicture.url.startsWith('http')) return user.profilePicture.url;
        // Construct the full URL using the backend BASE_URL
        // Ensure there's only one slash between BASE_URL and the path
        const path = user.profilePicture.url.startsWith('/') ? user.profilePicture.url : `/${user.profilePicture.url}`;
        return `${BASE_URL}${path}`;
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen bg-slate-50">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
        </div>
    );

    if (!user) return <Navigate to="/login" replace />;

    return (
        <div className="min-h-screen bg-slate-50 flex font-sans">
            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-40 flex md:hidden">
                    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm transition-opacity" onClick={() => setSidebarOpen(false)}></div>
                    <div className="relative flex-1 flex flex-col max-w-xs w-full bg-slate-900 border-r border-slate-800">
                        <div className="absolute top-0 right-0 -mr-12 pt-2">
                            <button
                                className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                                onClick={() => setSidebarOpen(false)}
                            >
                                <span className="sr-only">Close sidebar</span>
                                <Bars3Icon className="h-6 w-6 text-white" aria-hidden="true" />
                            </button>
                        </div>
                        <Sidebar collapsed={false} setCollapsed={() => { }} />
                    </div>
                </div>
            )}

            {/* Desktop Sidebar (Permanent) */}
            <div
                className={`hidden md:flex md:flex-col md:fixed md:inset-y-0 transition-all duration-300 z-50 ${collapsed ? 'md:w-20' : 'md:w-[280px]'}`}
            >
                <div className="flex-1 flex flex-col min-h-0 bg-slate-900 border-r border-slate-800 shadow-2xl">
                    <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
                </div>
            </div>

            <div className={`flex-1 flex flex-col w-0 overflow-hidden min-h-screen transition-all duration-300 ${collapsed ? 'md:pl-20' : 'md:pl-[280px]'}`}>
                {/* Header (Glass) */}
                <div className="sticky top-0 z-10 flex-shrink-0 flex h-16 glass border-b-0">
                    <button
                        type="button"
                        className="px-4 border-r border-gray-200 text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500 md:hidden"
                        onClick={() => setSidebarOpen(true)}
                    >
                        <span className="sr-only">Open sidebar</span>
                        <Bars3Icon className="h-6 w-6" aria-hidden="true" />
                    </button>
                    <div className="flex-1 px-4 flex justify-between items-center">
                        <div className="flex-1 flex">
                            {/* Search bar placeholder */}
                        </div>
                        <Link to="/dashboard/settings" className="ml-4 flex items-center md:ml-6 gap-4 group hover:bg-white/50 p-1.5 rounded-xl transition-colors">
                            <div className="flex flex-col items-end mr-2 hidden sm:block">
                                <span className="text-sm font-bold text-gray-900 group-hover:text-primary-700 transition-colors leading-tight">{user.fullName}</span>
                                <span className="text-xs text-primary-600 font-bold uppercase tracking-wider">{user.role}</span>
                            </div>
                            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold ring-2 ring-offset-2 ring-primary-500 shadow-lg overflow-hidden group-hover:scale-105 transition-transform">
                                {getProfileImageUrl() ? (
                                    <img
                                        src={getProfileImageUrl()}
                                        alt={user.fullName}
                                        className="h-full w-full object-cover"
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName)}&background=random`;
                                        }}
                                    />
                                ) : (
                                    user.fullName?.charAt(0) || "U"
                                )}
                            </div>
                        </Link>
                    </div>
                </div>

                <main className="flex-1 relative overflow-y-auto focus:outline-none p-6 md:p-10 scroll-smooth">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
