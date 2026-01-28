import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import AdminDashboard from "./AdminDashboard";
import AgentDashboard from "./AgentDashboard";
import CustomerDashboard from "./CustomerDashboard";
import ClaimOfficerDashboard from "./ClaimOfficerDashboard";
import UnderwriterDashboard from "./UnderwriterDashboard";

import FinanceManagerDashboard from "./FinanceManagerDashboard";
import FinanceOverview from "./FinanceOverview";

const DashboardHome = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            if (!user) return;

            // Direct return for roles that manage their own data fetching
            if (["claim_officer", "underwriter", "customer", "finance_manager"].includes(user.role?.toLowerCase())) {
                setLoading(false);
                return;
            }

            try {
                if (user.role?.toLowerCase() === "admin") {
                    const res = await api.get("/reports");
                    setStats({
                        users: res.data.users?.length || 1240,
                        revenue: 520000,
                        policies: res.data.policies?.length || 850,
                        pendingClaims: 42
                    });
                } else if (user.role?.toLowerCase() === "agent") {
                    setStats({ totalClients: 24, policiesSold: 156 });
                }
            } catch (error) {
                console.error("Failed to fetch dashboard stats", error);
                // Fallback for demo
                setStats({});
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [user?.role]);

    if (loading) return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse p-8">
            {[1, 2, 3].map(i => <div key={i} className="h-48 bg-gray-200 rounded-2xl"></div>)}
        </div>
    );

    // Render the appropriate dashboard
    const role = user.role?.toLowerCase();

    if (role === "admin") return <AdminDashboard stats={stats} user={user} />;
    if (role === "agent") return <AgentDashboard stats={stats} user={user} />;
    if (role === "claim_officer") return <ClaimOfficerDashboard stats={stats} user={user} />;
    if (role === "underwriter") return <UnderwriterDashboard stats={stats} user={user} />;
    if (role === "finance_manager") return <FinanceOverview stats={stats} user={user} />;

    // Default to Customer
    return <CustomerDashboard stats={stats} user={user} />;
};

export default DashboardHome;
