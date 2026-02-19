import React from "react";
import Sidebar from "../components/layout/Sidebar";
import { Outlet, Navigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Bars3Icon, BellIcon, MagnifyingGlassIcon, UserCircleIcon } from "@heroicons/react/24/outline";
import { BASE_URL } from "../services/api";

const DashboardLayout = () => {
    const { user, loading } = useAuth();
    const [sidebarOpen, setSidebarOpen] = React.useState(false);
    const [collapsed, setCollapsed] = React.useState(false);

    // Helper to get formatted profile image URL
    const getProfileImageUrl = () => {
        if (!user?.profilePicture?.url) return null;
        if (user.profilePicture.url.startsWith('http')) return user.profilePicture.url;
        const path = user.profilePicture.url.startsWith('/') ? user.profilePicture.url : `/${user.profilePicture.url}`;
        return `${BASE_URL}${path}`;
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen bg-secondary-50">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent-600"></div>
        </div>
    );

    if (!user) return <Navigate to="/login" replace />;

    return (
        <div className="min-h-screen bg-secondary-50 flex font-sans">
            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-40 flex md:hidden">
                    <div className="fixed inset-0 bg-primary-900/60 backdrop-blur-sm transition-opacity" onClick={() => setSidebarOpen(false)}></div>
                    <div className="relative flex-1 flex flex-col max-w-xs w-full bg-primary-900 border-r border-white/5 shadow-2xl">
                        <div className="absolute top-0 right-0 -mr-12 pt-4">
                            <button
                                className="flex items-center justify-center h-10 w-10 rounded-full bg-white/10 text-white focus:outline-none"
                                onClick={() => setSidebarOpen(false)}
                            >
                                <Bars3Icon className="h-6 w-6" />
                            </button>
                        </div>
                        <Sidebar collapsed={false} setCollapsed={() => { }} />
                    </div>
                </div>
            )}

            {/* Desktop Sidebar */}
            <div
                className={`hidden md:flex md:flex-col md:fixed md:inset-y-0 transition-all duration-300 z-50 ${collapsed ? 'md:w-[88px]' : 'md:w-[280px]'}`}
            >
                <div className="flex-1 flex flex-col min-h-0 bg-primary-900 border-r border-white/5 shadow-premium">
                    <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
                </div>
            </div>

            <div className={`flex-1 flex flex-col w-0 overflow-hidden min-h-screen transition-all duration-300 ${collapsed ? 'md:pl-[88px]' : 'md:pl-[280px]'}`}>
                {/* Header */}
                <header className="sticky top-0 z-30 flex-shrink-0 flex h-20 bg-white/80 backdrop-blur-md border-b border-secondary-200 lg:px-8">
                    <div className="flex-1 flex justify-between items-center px-4 sm:px-0">
                        <div className="flex items-center gap-4">
                            <button
                                type="button"
                                className="p-2 -ml-2 text-secondary-500 md:hidden"
                                onClick={() => setSidebarOpen(true)}
                            >
                                <Bars3Icon className="h-7 w-7" />
                            </button>

                            {/* Search */}
                            <div className="hidden md:flex items-center bg-secondary-100 rounded-xl px-4 py-2 w-72 group focus-within:bg-white focus-within:ring-2 focus-within:ring-accent-500 transition-all">
                                <MagnifyingGlassIcon className="h-5 w-5 text-secondary-400 group-focus-within:text-accent-600" />
                                <input
                                    type="text"
                                    placeholder="Search everything..."
                                    className="bg-transparent border-none focus:ring-0 text-sm ml-2 w-full text-secondary-800 placeholder:text-secondary-400 font-medium"
                                />
                            </div>
                        </div>

                        <div className="flex items-center space-x-4 ml-auto">
                            {/* Actions */}
                            <button className="p-2.5 rounded-xl bg-secondary-100 text-secondary-600 hover:bg-secondary-200 transition-colors relative">
                                <BellIcon className="h-6 w-6" />
                                <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-accent-500 border-2 border-white rounded-full"></span>
                            </button>

                            <div className="h-10 w-px bg-secondary-200 mx-2"></div>

                            {/* Profile Link */}
                            <Link to="/dashboard/settings" className="flex items-center gap-4 group">
                                <div className="flex flex-col items-end hidden sm:flex">
                                    <span className="text-[14px] font-extrabold text-secondary-900 group-hover:text-accent-600 transition-colors leading-none tracking-tight">
                                        {user.fullName}
                                    </span>
                                    <span className="text-[10px] text-accent-600 font-black uppercase tracking-widest mt-1">
                                        {user.role?.replace('_', ' ')}
                                    </span>
                                </div>
                                <div className="h-11 w-11 rounded-xl bg-primary-900 ring-4 ring-secondary-100 flex items-center justify-center text-white overflow-hidden shadow-lg transition-transform group-hover:scale-105 border border-white/10">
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
                                        <UserCircleIcon className="h-7 w-7 text-primary-200" />
                                    )}
                                </div>
                            </Link>
                        </div>
                    </div>
                </header>

                <main className="flex-1 relative overflow-y-auto focus:outline-none p-6 md:p-10 scroll-smooth">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
