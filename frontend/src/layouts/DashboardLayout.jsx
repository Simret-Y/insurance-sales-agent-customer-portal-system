import React from "react";
import Sidebar from "../components/layout/Sidebar";
import { Outlet, Navigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Bars3Icon, BellIcon, MagnifyingGlassIcon, UserCircleIcon, SunIcon, MoonIcon } from "@heroicons/react/24/outline";
import api, { BASE_URL } from "../services/api";

const DashboardLayout = () => {
    const { user, loading } = useAuth();
    const location = useLocation();
    const [unreadNotifications, setUnreadNotifications] = React.useState(0);
    const [sidebarOpen, setSidebarOpen] = React.useState(false);
    const [collapsed, setCollapsed] = React.useState(false);
    const [isDarkMode, setIsDarkMode] = React.useState(false);

    React.useEffect(() => {
        const fetchUnreadCount = async () => {
            try {
                const res = await api.get("/notifications");
                setUnreadNotifications(res.data.unreadCount || 0);
            } catch (error) {
                console.error("Failed to fetch unread count", error);
            }
        };
        if (user) fetchUnreadCount();

        if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            document.documentElement.classList.add('dark');
            setIsDarkMode(true);
        } else {
            document.documentElement.classList.remove('dark');
            setIsDarkMode(false);
        }
    }, [user, location.pathname]);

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

    // Helper to get formatted profile image URL
    const getProfileImageUrl = () => {
        if (!user?.profilePicture?.url) return null;
        if (user.profilePicture.url.startsWith('http')) return user.profilePicture.url;
        const path = user.profilePicture.url.startsWith('/') ? user.profilePicture.url : `/${user.profilePicture.url}`;
        return `${BASE_URL}${path}`;
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-secondary-50 dark:bg-secondary-950 transition-colors duration-500">
            <div className="relative">
                <div className="animate-spin rounded-full h-24 w-24 border-t-2 border-b-2 border-accent-500"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="h-12 w-12 bg-primary-600 rounded-xl animate-pulse"></div>
                </div>
            </div>
            <p className="mt-8 text-secondary-500 font-bold uppercase tracking-[3px] text-xs animate-pulse">Initializing Portal...</p>
        </div>
    );

    if (!user) return <Navigate to="/login" replace />;

    return (
        <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950 flex font-sans transition-colors duration-500">
            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-50 flex md:hidden">
                    <div className="fixed inset-0 bg-primary-950/80 backdrop-blur-md transition-opacity" onClick={() => setSidebarOpen(false)}></div>
                    <div className="relative flex-1 flex flex-col max-w-[280px] w-full bg-primary-900 shadow-2xl">
                        <div className="absolute top-4 right-[-50px]">
                            <button
                                className="flex items-center justify-center h-10 w-10 rounded-full bg-white/10 text-white focus:outline-none border border-white/20"
                                onClick={() => setSidebarOpen(false)}
                            >
                                <Bars3Icon className="h-6 w-6" />
                            </button>
                        </div>
                        <Sidebar collapsed={false} setCollapsed={() => { }} isMobile />
                    </div>
                </div>
            )}

            {/* Desktop Sidebar */}
            <div
                className={`hidden md:flex md:flex-col md:fixed md:inset-y-0 transition-all duration-500 z-40 ${collapsed ? 'md:w-[88px]' : 'md:w-[280px]'}`}
            >
                <div className="flex-1 flex flex-col min-h-0 bg-primary-950 shadow-premium border-r border-white/5">
                    <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
                </div>
            </div>

            <div className={`flex-1 flex flex-col w-0 overflow-hidden min-h-screen transition-all duration-500 ${collapsed ? 'md:pl-[88px]' : 'md:pl-[280px]'}`}>
                {/* Header */}
                <header className="sticky top-0 z-30 flex-shrink-0 flex h-20 bg-transparent backdrop-blur-sm border-b border-secondary-200/50 dark:border-secondary-800/50 transition-colors duration-500 lg:px-10">
                    <div className="flex-1 flex justify-between items-center px-4 sm:px-0">
                        <div className="flex items-center gap-6">
                            <button
                                type="button"
                                className="p-2 -ml-2 text-secondary-500 dark:text-secondary-400 md:hidden hover:bg-secondary-100 dark:hover:bg-secondary-800 rounded-lg transition-colors"
                                onClick={() => setSidebarOpen(true)}
                            >
                                <Bars3Icon className="h-7 w-7" />
                            </button>

                            {/* Search */}
                            <div className="hidden md:flex items-center bg-secondary-100 dark:bg-secondary-800 p-[1px] rounded-2xl w-80 group focus-within:bg-gradient-premium transition-all">
                                <div className="flex items-center bg-secondary-100 dark:bg-secondary-800 rounded-[15px] px-4 py-2 w-full">
                                    <MagnifyingGlassIcon className="h-5 w-5 text-secondary-400 group-focus-within:text-accent-500 transition-colors" />
                                    <input
                                        type="text"
                                        placeholder="Search dashboard..."
                                        className="bg-transparent border-none focus:ring-0 text-sm ml-2 w-full text-secondary-800 dark:text-white placeholder:text-secondary-400 dark:placeholder:text-secondary-500 font-medium"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center space-x-3 ml-auto">
                            {/* Dark Mode Toggle */}
                            <button
                                onClick={toggleDarkMode}
                                className="p-2.5 rounded-xl bg-secondary-100 dark:bg-secondary-800 text-secondary-600 dark:text-secondary-400 hover:bg-white dark:hover:bg-secondary-700 hover:shadow-sm transition-all"
                            >
                                {isDarkMode ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
                            </button>

                            {/* Notifications */}
                            <Link
                                to="/dashboard/notifications"
                                className="p-2.5 rounded-xl bg-secondary-100 dark:bg-secondary-800 text-secondary-600 dark:text-secondary-400 hover:bg-white dark:hover:bg-secondary-700 hover:shadow-sm transition-all relative"
                            >
                                <BellIcon className="h-5 w-5" />
                                {unreadNotifications > 0 && (
                                    <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-status-error animate-pulse border-2 border-white dark:border-secondary-800 rounded-full"></span>
                                )}
                            </Link>

                            <div className="h-8 w-px bg-secondary-200 dark:bg-secondary-800 mx-2"></div>

                            {/* Profile Link */}
                            <Link to="/dashboard/settings" className="flex items-center gap-4 group pl-2">
                                <div className="flex flex-col items-end hidden lg:flex">
                                    <span className="text-[14px] font-black text-secondary-900 dark:text-white group-hover:text-accent-500 transition-colors leading-none tracking-tight">
                                        {user.fullName}
                                    </span>
                                    <span className="text-[9px] text-accent-600 dark:text-accent-400 font-black uppercase tracking-[2px] mt-1.5 px-2 py-0.5 bg-accent-500/10 rounded-full">
                                        {user.role?.replace('_', ' ')}
                                    </span>
                                </div>
                                <div className="h-12 w-12 rounded-[1.2rem] bg-secondary-100 dark:bg-secondary-800 ring-4 ring-secondary-50 dark:ring-secondary-950 flex items-center justify-center text-white overflow-hidden shadow-premium group-hover:shadow-neon transition-all duration-300 border border-secondary-200 dark:border-secondary-700">
                                    {getProfileImageUrl() ? (
                                        <img
                                            src={getProfileImageUrl()}
                                            alt={user.fullName}
                                            className="h-full w-full object-cover"
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName)}&background=1e1b4b&color=fff&bold=true`;
                                            }}
                                        />
                                    ) : (
                                        <UserCircleIcon className="h-8 w-8 text-secondary-400" />
                                    )}
                                </div>
                            </Link>
                        </div>
                    </div>
                </header>

                <main className="flex-1 relative overflow-y-auto focus:outline-none p-6 md:p-10 scroll-smooth bg-secondary-50 dark:bg-secondary-950 transition-colors duration-500">
                    {/* Background Accents (Optional subtle blurs for dashboard) */}
                    <div className="absolute top-0 right-0 w-96 h-96 bg-accent-500/5 rounded-full blur-[100px] pointer-events-none -z-10" />
                    <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary-500/5 rounded-full blur-[100px] pointer-events-none -z-10" />

                    <div className="max-w-[1600px] mx-auto">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
