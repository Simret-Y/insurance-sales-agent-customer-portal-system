import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import Card from "../../components/common/Card";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import { 
    UserGroupIcon, 
    CurrencyDollarIcon, 
    DocumentTextIcon,
    ChartBarIcon,
    ArrowTrendingUpIcon,
    ClockIcon,
    StarIcon,
    TrophyIcon,
    BanknotesIcon,
    ShoppingCartIcon,
    UserPlusIcon,
    BellAlertIcon
} from "@heroicons/react/24/outline";
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';
import { toast } from "react-toastify";
import moment from "moment";
import { useAuth } from "../../context/AuthContext";

const AgentDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [dashboardData, setDashboardData] = useState({
        stats: {
            totalSales: 0,
            activeClients: 0,
            totalCommission: 0,
            pendingCommission: 0,
            monthlyTarget: 0,
            targetAchievement: 0,
            policiesSold: 0,
            averagePremium: 0,
            clientRetention: 0,
            commissionRate: 0
        },
        performance: {
            salesTrend: [],
            commissionTrend: [],
            productMix: [],
            clientAcquisition: []
        },
        recentPolicies: [],
        upcomingRenewals: [],
        topClients: [],
        alerts: []
    });
    const [loading, setLoading] = useState(true);
    const [timeFilter, setTimeFilter] = useState('month');
    const [activeTab, setActiveTab] = useState('overview');

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const [statsRes, policiesRes, renewalsRes, clientsRes] = await Promise.all([
                api.get(`/agents/dashboard/stats?period=${timeFilter}`),
                api.get("/agents/dashboard/recent-policies?limit=10"),
                api.get("/agents/dashboard/upcoming-renewals"),
                api.get("/agents/dashboard/top-clients")
            ]);

            setDashboardData({
                stats: statsRes.data.stats,
                performance: statsRes.data.performance || {
                    salesTrend: [],
                    productMix: [
                        { name: 'Motor', value: 60 },
                        { name: 'Property', value: 25 },
                        { name: 'Life', value: 15 }
                    ]
                },
                recentPolicies: policiesRes.data.policies || [],
                upcomingRenewals: renewalsRes.data.renewals || [],
                topClients: clientsRes.data.clients || [],
                alerts: statsRes.data.alerts || []
            });
        } catch (error) {
            console.error("Failed to fetch dashboard data", error);
            toast.error("Unable to load dashboard data");
            
            // Fallback data
            setDashboardData({
                stats: {
                    totalSales: 4560000,
                    activeClients: 42,
                    totalCommission: 684000,
                    pendingCommission: 125000,
                    monthlyTarget: 5000000,
                    targetAchievement: 91.2,
                    policiesSold: 156,
                    averagePremium: 29230,
                    clientRetention: 88.5,
                    commissionRate: 15
                },
                performance: {
                    salesTrend: [
                        { month: 'Jan', sales: 380000, commission: 57000 },
                        { month: 'Feb', sales: 420000, commission: 63000 },
                        { month: 'Mar', sales: 510000, commission: 76500 },
                        { month: 'Apr', sales: 480000, commission: 72000 },
                        { month: 'May', sales: 520000, commission: 78000 },
                        { month: 'Jun', sales: 560000, commission: 84000 },
                    ],
                    productMix: [
                        { name: 'Motor', value: 65, color: '#0088FE' },
                        { name: 'Property', value: 22, color: '#00C49F' },
                        { name: 'Life', value: 13, color: '#FFBB28' }
                    ]
                },
                recentPolicies: Array.from({ length: 5 }, (_, i) => ({
                    _id: i.toString(),
                    policyNumber: `POL-2023-${1000 + i}`,
                    productName: i % 3 === 0 ? 'Comprehensive Motor' : i % 3 === 1 ? 'Home Insurance' : 'Term Life',
                    premiumBreakdown: { totalPayable: 25000 + i * 5000 },
                    status: ['active', 'pending', 'active', 'expired', 'active'][i],
                    createdAt: moment().subtract(i, 'days').toDate()
                })),
                upcomingRenewals: Array.from({ length: 3 }, (_, i) => ({
                    policyNumber: `REN-2023-${2000 + i}`,
                    clientName: `Client ${i + 1}`,
                    product: ['Motor', 'Property', 'Life'][i],
                    renewalDate: moment().add(i + 1, 'months').format('YYYY-MM-DD'),
                    premium: 30000 + i * 10000
                })),
                topClients: Array.from({ length: 5 }, (_, i) => ({
                    name: `Client ${i + 1}`,
                    policies: 5 + i,
                    totalPremium: 150000 + i * 50000,
                    lastPurchase: moment().subtract(i * 10, 'days').format('MMM D')
                })),
                alerts: [
                    { id: 1, type: 'warning', message: '2 policies due for renewal in 7 days' },
                    { id: 2, type: 'success', message: 'Commission payout scheduled for tomorrow' }
                ]
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
        const interval = setInterval(fetchDashboardData, 60000);
        return () => clearInterval(interval);
    }, [timeFilter]);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-ET', {
            style: 'currency',
            currency: 'ETB',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    const calculateProgress = (current, target) => {
        return Math.min((current / target) * 100, 100);
    };

    const getStatusColor = (status) => {
        const colors = {
            'active': 'bg-green-100 text-green-800',
            'pending': 'bg-yellow-100 text-yellow-800',
            'expired': 'bg-gray-100 text-gray-800',
            'cancelled': 'bg-red-100 text-red-800'
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    if (loading) {
        return <LoadingSpinner message="Loading agent dashboard..." />;
    }

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header with Agent Info */}
            <div className="bg-gradient-to-r from-primary-900 to-primary-700 p-8 rounded-3xl text-white shadow-2xl">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">Agent Portal</h1>
                        <p className="text-primary-200 text-lg">Welcome back, {user.fullName}!</p>
                        <div className="flex items-center gap-4 mt-4">
                            <div className="flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full">
                                <StarIcon className="h-4 w-4 text-yellow-300" />
                                <span className="text-sm">Gold Tier Agent</span>
                            </div>
                            <div className="text-sm text-primary-200">
                                Agent ID: {user.agentId || 'AGT-' + user._id.slice(-6)}
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            <div className="text-2xl font-bold">#{user.rank || '15'}</div>
                            <div className="text-sm text-primary-200">Agent Ranking</div>
                        </div>
                        <TrophyIcon className="h-10 w-10 text-yellow-300" />
                    </div>
                </div>
            </div>

            {/* Alerts */}
            {dashboardData.alerts.length > 0 && (
                <div className="space-y-2">
                    {dashboardData.alerts.map(alert => (
                        <div key={alert.id} className={`p-4 rounded-lg border-l-4 ${
                            alert.type === 'warning' ? 'bg-yellow-50 border-yellow-500 text-yellow-800' :
                            alert.type === 'success' ? 'bg-green-50 border-green-500 text-green-800' :
                            'bg-blue-50 border-blue-500 text-blue-800'
                        }`}>
                            <div className="flex items-center gap-3">
                                <BellAlertIcon className="h-5 w-5" />
                                <span>{alert.message}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Total Sales */}
                <Card className="p-6 border-t-4 border-green-500 shadow-lg hover:shadow-xl transition-all">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-bold text-gray-500 uppercase tracking-wide">Total Sales</p>
                            <h3 className="text-3xl font-bold text-gray-900 mt-2">
                                {formatCurrency(dashboardData.stats.totalSales)}
                            </h3>
                            <div className="flex items-center gap-2 mt-2">
                                <ArrowTrendingUpIcon className="h-4 w-4 text-green-500" />
                                <span className="text-sm font-medium text-green-600">
                                    {dashboardData.stats.targetAchievement}% of target
                                </span>
                            </div>
                        </div>
                        <div className="p-3 bg-green-50 rounded-xl">
                            <CurrencyDollarIcon className="h-8 w-8 text-green-600" />
                        </div>
                    </div>
                    <div className="mt-4">
                        <div className="flex justify-between text-sm text-gray-600 mb-1">
                            <span>Monthly Target: {formatCurrency(dashboardData.stats.monthlyTarget)}</span>
                            <span>{dashboardData.stats.targetAchievement}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                                className="bg-green-500 h-2 rounded-full transition-all duration-500"
                                style={{ width: `${dashboardData.stats.targetAchievement}%` }}
                            ></div>
                        </div>
                    </div>
                </Card>

                {/* Active Clients */}
                <Card className="p-6 border-t-4 border-blue-500 shadow-lg hover:shadow-xl transition-all">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-bold text-gray-500 uppercase tracking-wide">Active Clients</p>
                            <h3 className="text-3xl font-bold text-gray-900 mt-2">{dashboardData.stats.activeClients}</h3>
                            <div className="mt-2">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-600">Retention Rate</span>
                                    <span className="font-bold text-green-600">{dashboardData.stats.clientRetention}%</span>
                                </div>
                            </div>
                        </div>
                        <div className="p-3 bg-blue-50 rounded-xl">
                            <UserGroupIcon className="h-8 w-8 text-blue-600" />
                        </div>
                    </div>
                    <div className="mt-4">
                        <Link to="/dashboard/agent/clients" className="text-blue-600 text-sm font-medium hover:underline flex items-center gap-1">
                            Manage Clients <ArrowTrendingUpIcon className="h-3 w-3" />
                        </Link>
                    </div>
                </Card>

                {/* Total Commission */}
                <Card className="p-6 border-t-4 border-purple-500 shadow-lg hover:shadow-xl transition-all">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-bold text-gray-500 uppercase tracking-wide">Total Commission</p>
                            <h3 className="text-3xl font-bold text-gray-900 mt-2">
                                {formatCurrency(dashboardData.stats.totalCommission)}
                            </h3>
                            <div className="mt-2">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-600">Pending</span>
                                    <span className="font-bold text-orange-600">
                                        {formatCurrency(dashboardData.stats.pendingCommission)}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div className="p-3 bg-purple-50 rounded-xl">
                            <BanknotesIcon className="h-8 w-8 text-purple-600" />
                        </div>
                    </div>
                    <div className="mt-4">
                        <div className="text-sm text-gray-600">
                            Commission Rate: <span className="font-bold">{dashboardData.stats.commissionRate}%</span>
                        </div>
                    </div>
                </Card>

                {/* Policies Sold */}
                <Card className="p-6 border-t-4 border-orange-500 shadow-lg hover:shadow-xl transition-all">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-bold text-gray-500 uppercase tracking-wide">Policies Sold</p>
                            <h3 className="text-3xl font-bold text-gray-900 mt-2">{dashboardData.stats.policiesSold}</h3>
                            <div className="mt-2">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-600">Avg Premium</span>
                                    <span className="font-bold text-gray-700">
                                        {formatCurrency(dashboardData.stats.averagePremium)}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div className="p-3 bg-orange-50 rounded-xl">
                            <DocumentTextIcon className="h-8 w-8 text-orange-600" />
                        </div>
                    </div>
                </Card>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Link to="/dashboard/new-policy" className="p-4 bg-primary-600 text-white rounded-xl text-center font-bold hover:bg-primary-700 transition-all shadow-lg hover:shadow-xl group">
                    <ShoppingCartIcon className="h-6 w-6 mx-auto mb-2" />
                    Sell New Policy
                </Link>
                <Link to="/dashboard/agent/clients" className="p-4 border border-gray-300 rounded-xl text-center font-bold hover:bg-gray-50 transition-all shadow-sm hover:shadow group">
                    <UserGroupIcon className="h-6 w-6 mx-auto mb-2 text-gray-600" />
                    Manage Clients
                </Link>
                <Link to="/dashboard/agent/commission" className="p-4 border border-gray-300 rounded-xl text-center font-bold hover:bg-gray-50 transition-all shadow-sm hover:shadow group">
                    <BanknotesIcon className="h-6 w-6 mx-auto mb-2 text-gray-600" />
                    View Commission
                </Link>
                <Link to="/dashboard/agent/leads" className="p-4 border border-gray-300 rounded-xl text-center font-bold hover:bg-gray-50 transition-all shadow-sm hover:shadow group">
                    <UserPlusIcon className="h-6 w-6 mx-auto mb-2 text-gray-600" />
                    New Leads
                </Link>
            </div>

            {/* Charts and Performance */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Sales Trend Chart */}
                <Card className="p-6 shadow-lg">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-gray-900">Sales Performance</h3>
                        <select 
                            value={timeFilter}
                            onChange={(e) => setTimeFilter(e.target.value)}
                            className="px-3 py-1 border rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
                        >
                            <option value="week">Last Week</option>
                            <option value="month">This Month</option>
                            <option value="quarter">This Quarter</option>
                            <option value="year">This Year</option>
                        </select>
                    </div>
                    <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={dashboardData.performance.salesTrend}>
                                <defs>
                                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                                        <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                                    </linearGradient>
                                    <linearGradient id="colorCommission" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8}/>
                                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="month" />
                                <YAxis />
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <Tooltip 
                                    formatter={(value) => [formatCurrency(value), 'Amount']}
                                    labelFormatter={(label) => `Period: ${label}`}
                                />
                                <Area type="monotone" dataKey="sales" stroke="#10B981" fillOpacity={1} fill="url(#colorSales)" name="Sales" />
                                <Area type="monotone" dataKey="commission" stroke="#8B5CF6" fillOpacity={1} fill="url(#colorCommission)" name="Commission" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                {/* Product Mix */}
                <Card className="p-6 shadow-lg">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Product Distribution</h3>
                    <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={dashboardData.performance.productMix}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={90}
                                    paddingAngle={5}
                                    dataKey="value"
                                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                >
                                    {dashboardData.performance.productMix.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color || ['#0088FE', '#00C49F', '#FFBB28'][index]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value) => [`${value}%`, 'Market Share']} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>

            {/* Bottom Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Sales */}
                <Card className="lg:col-span-2 p-6 shadow-lg">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Recent Sales</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b text-gray-500 text-sm">
                                    <th className="pb-3 font-medium">Policy No</th>
                                    <th className="pb-3 font-medium">Product</th>
                                    <th className="pb-3 font-medium">Client</th>
                                    <th className="pb-3 font-medium">Premium</th>
                                    <th className="pb-3 font-medium">Date</th>
                                    <th className="pb-3 font-medium">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {dashboardData.recentPolicies.map(policy => (
                                    <tr key={policy._id} className="group hover:bg-gray-50 transition-colors">
                                        <td className="py-3 font-mono text-sm">{policy.policyNumber}</td>
                                        <td className="py-3">{policy.productName}</td>
                                        <td className="py-3 text-gray-600">Client #{policy._id}</td>
                                        <td className="py-3 font-bold">{formatCurrency(policy.premiumBreakdown?.totalPayable || 0)}</td>
                                        <td className="py-3 text-sm text-gray-500">
                                            {moment(policy.createdAt).format('MMM D')}
                                        </td>
                                        <td className="py-3">
                                            <span className={`px-2 py-1 rounded text-xs font-bold ${getStatusColor(policy.status)}`}>
                                                {policy.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {dashboardData.recentPolicies.length === 0 && (
                            <p className="text-center text-gray-500 py-4">No recent sales found.</p>
                        )}
                    </div>
                    <div className="mt-4 text-right">
                        <Link to="/dashboard/agent/sales" className="text-primary-600 hover:underline font-medium">
                            View All Sales →
                        </Link>
                    </div>
                </Card>

                {/* Upcoming Renewals */}
                <Card className="p-6 shadow-lg">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Upcoming Renewals</h3>
                    <div className="space-y-4">
                        {dashboardData.upcomingRenewals.map((renewal, index) => (
                            <div key={index} className="p-4 border rounded-lg hover:border-primary-500 transition-colors">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h4 className="font-bold text-gray-900">{renewal.policyNumber}</h4>
                                        <p className="text-sm text-gray-600">{renewal.product}</p>
                                        <p className="text-xs text-gray-500 mt-1">Client: {renewal.clientName}</p>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-bold text-gray-900">{formatCurrency(renewal.premium)}</div>
                                        <div className="text-xs text-gray-500 flex items-center gap-1">
                                            <ClockIcon className="h-3 w-3" />
                                            {moment(renewal.renewalDate).fromNow()}
                                        </div>
                                    </div>
                                </div>
                                <button className="w-full mt-3 py-2 bg-primary-50 text-primary-700 rounded-lg text-sm font-medium hover:bg-primary-100 transition-colors">
                                    Send Reminder
                                </button>
                            </div>
                        ))}
                        {dashboardData.upcomingRenewals.length === 0 && (
                            <p className="text-center text-gray-500 py-4">No upcoming renewals.</p>
                        )}
                    </div>
                </Card>
            </div>

            {/* Top Clients */}
            <Card className="p-6 shadow-lg">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-gray-900">Top Clients</h3>
                    <Link to="/dashboard/agent/clients" className="text-primary-600 hover:underline font-medium">
                        View All Clients
                    </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    {dashboardData.topClients.map((client, index) => (
                        <div key={index} className="p-4 border rounded-lg text-center hover:border-primary-500 transition-colors">
                            <div className="h-16 w-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                <span className="text-xl font-bold text-primary-700">
                                    {client.name.charAt(0)}
                                </span>
                            </div>
                            <h4 className="font-bold text-gray-900">{client.name}</h4>
                            <div className="space-y-1 mt-2">
                                <div className="text-sm text-gray-600">
                                    {client.policies} Policies
                                </div>
                                <div className="text-sm font-bold text-gray-900">
                                    {formatCurrency(client.totalPremium)}
                                </div>
                                <div className="text-xs text-gray-500">
                                    Last: {client.lastPurchase}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>
        </div>
    );
};

export default AgentDashboard;
