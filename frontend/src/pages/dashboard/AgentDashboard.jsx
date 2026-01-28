import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import {
  UserGroupIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ClockIcon,
  StarIcon,
  TrophyIcon,
  BanknotesIcon,
  ShoppingCartIcon,
  UserPlusIcon,
  BellAlertIcon,
  PencilIcon,
  EyeIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  CalendarIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  LightBulbIcon,
  RocketLaunchIcon,
  PresentationChartBarIcon,
  ChartPieIcon,
  ChatBubbleLeftRightIcon,
  Cog6ToothIcon,
  ArrowPathIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  PlusIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  Bars3Icon,
  XMarkIcon
} from "@heroicons/react/24/outline";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line, ScatterChart, Scatter,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import { toast } from "react-toastify";
import moment from "moment";
import { useAuth } from "../../context/AuthContext";
import { format, subDays, startOfMonth, endOfMonth, eachDayOfInterval, isWithinInterval } from 'date-fns';
import LeadManager from "../../components/dashboard/agent/LeadManager";
import CommissionForecast from "../../components/dashboard/agent/CommissionForecast";

const AgentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState({
    stats: {
      totalSales: 0, activeClients: 0, totalCommission: 0, pendingCommission: 0,
      monthlyTarget: 0, targetAchievement: 0, policiesSold: 0,
      averagePremium: 0, clientRetention: 0, commissionRate: 0
    },
    performance: { salesTrend: [], productMix: [] },
    recentPolicies: [], upcomingRenewals: [], topClients: [], alerts: []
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
        performance: statsRes.data.performance || { salesTrend: [], productMix: [] },
        recentPolicies: policiesRes.data.policies || [],
        upcomingRenewals: renewalsRes.data.renewals || [],
        topClients: clientsRes.data.clients || [],
        alerts: statsRes.data.alerts || []
      });
    } catch (error) {
      console.error("Failed to fetch dashboard data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [timeFilter]);

  const formatCurrency = (amount) => new Intl.NumberFormat('en-ET', { style: 'currency', currency: 'ETB', maximumFractionDigits: 0 }).format(amount);

  const getPolicyIcon = (type) => {
    const icons = { motor: RocketLaunchIcon, property: ChartPieIcon, life: StarIcon, default: DocumentTextIcon };
    return icons[type?.toLowerCase()] || icons.default;
  };

  if (loading) return <LoadingSpinner message="Loading agent dashboard..." />;

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-900 via-primary-800 to-primary-700 p-10 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-10 opacity-10"><ChartBarIcon className="w-64 h-64 rotate-12" /></div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
          <div>
            <h1 className="text-4xl font-black mb-2 tracking-tight">Agent Command Center 🚀</h1>
            <p className="text-primary-100 text-lg opacity-80 font-medium">Powering your success, {user.fullName.split(' ')[0]}</p>
            <div className="mt-6 flex items-center gap-3">
              <span className="bg-yellow-400 text-primary-900 px-4 py-1 rounded-full text-xs font-black uppercase tracking-wider shadow-lg">Gold Tier</span>
              <span className="text-primary-200 text-sm font-bold">ID: {user?._id?.slice(-6).toUpperCase()}</span>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20 text-center">
            <p className="text-sm font-bold text-primary-200 uppercase tracking-widest mb-1">Total Earnings</p>
            <p className="text-3xl font-black">{formatCurrency(dashboardData.stats.totalCommission)}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white p-2 rounded-2xl shadow-sm border border-gray-100 sticky top-4 z-40 overflow-x-auto no-scrollbar">
        {['overview', 'leads', 'forecast'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-3 px-6 rounded-xl font-black text-sm uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-primary-600 text-white shadow-lg' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
              }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-8 animate-in zoom-in-95 duration-500">
          {/* Earnings Card */}
          <Card className="p-8 bg-black text-white overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary-600/20 blur-[100px] rounded-full -mr-32 -mt-32"></div>
            <div className="relative z-10 grid md:grid-cols-3 gap-8 items-center">
              <div className="md:col-span-2">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-primary-500/20 rounded-xl">
                    <BanknotesIcon className="w-6 h-6 text-primary-400" />
                  </div>
                  <h3 className="text-2xl font-black">Commission Settlements</h3>
                </div>
                <div className="grid grid-cols-2 gap-8">
                  <div>
                    <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-1">Approved & Available</p>
                    <p className="text-3xl font-black text-emerald-400">{formatCurrency(dashboardData.stats.pendingCommission || 0)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-1">Total Earned Life-to-date</p>
                    <p className="text-3xl font-black">{formatCurrency(dashboardData.stats.totalCommission || 0)}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white/5 border border-white/10 p-6 rounded-[2rem] text-center">
                <p className="text-sm font-bold text-gray-400 mb-4">Threshold: ETB 100.00</p>
                <Button
                  className="w-full bg-primary-600 hover:bg-primary-500 text-white font-black py-4 rounded-2xl shadow-xl shadow-primary-600/20 disabled:grayscale disabled:opacity-50"
                  disabled={dashboardData.stats.pendingCommission < 100}
                  onClick={async () => {
                    try {
                      const res = await api.post('/agents/commissions/request-payout');
                      toast.success(res.data.message);
                      fetchDashboardData();
                    } catch (err) {
                      toast.error(err.response?.data?.message || "Payout request failed");
                      if (err.response?.data?.message?.includes('bank account')) {
                        navigate('/dashboard/settings');
                      }
                    }
                  }}
                >
                  Request Payout
                </Button>
                {dashboardData.stats.pendingCommission < 100 && (
                  <p className="mt-4 text-[10px] uppercase font-black tracking-widest text-primary-400">Add ETB {(100 - dashboardData.stats.pendingCommission).toFixed(2)} to withdraw</p>
                )}
              </div>
            </div>
          </Card>
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { label: 'Revenue', val: formatCurrency(dashboardData.stats.totalSales), color: 'green', icon: CurrencyDollarIcon },
              { label: 'Clients', val: dashboardData.stats.activeClients, color: 'blue', icon: UserGroupIcon },
              { label: 'Retention', val: `${dashboardData.stats.clientRetention}%`, color: 'purple', icon: ArrowTrendingUpIcon },
              { label: 'Target', val: `${dashboardData.stats.targetAchievement}%`, color: 'orange', icon: TrophyIcon }
            ].map((s, i) => (
              <Card key={i} className={`p-6 border-b-4 border-${s.color}-500 shadow-xl hover:-translate-y-1 transition-transform`}>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">{s.label}</p>
                    <h3 className="text-2xl font-black text-gray-900">{s.val}</h3>
                  </div>
                  <div className={`p-3 bg-${s.color}-50 rounded-2xl text-${s.color}-600`}><s.icon className="w-6 h-6" /></div>
                </div>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="p-8">
              <h3 className="text-xl font-bold mb-6">Sales & Commission Trend</h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dashboardData.performance.salesTrend}>
                    <defs>
                      <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1} />
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                    <Tooltip
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                    <Area type="monotone" dataKey="sales" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                    <Area type="monotone" dataKey="commission" stroke="#10b981" strokeWidth={2} fill="transparent" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Product Portfolio</h3>
                <div className="flex gap-2">
                  <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-500"></div><span className="text-[10px] font-bold">Mix</span></div>
                </div>
              </div>
              <div className="h-[300px] flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={dashboardData.performance.productMix}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {dashboardData.performance.productMix.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-8 lg:col-span-2">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Recent Sales Lifecycle</h3>
                <button className="text-primary-600 font-bold text-sm hover:underline" onClick={() => navigate('/dashboard/policies')}>View All Policies</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[10px] font-black uppercase text-gray-400 border-b border-gray-100">
                      <th className="pb-3 px-4">Policy #</th>
                      <th className="pb-3 px-4">Product</th>
                      <th className="pb-3 px-4">Premium</th>
                      <th className="pb-3 px-4">Status</th>
                      <th className="pb-3 px-4 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {dashboardData.recentPolicies.map(p => (
                      <tr key={p._id} className="hover:bg-gray-50 transition-colors group">
                        <td className="py-4 px-4 font-mono text-xs font-bold text-primary-600">{p.policyNumber}</td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-gray-100 rounded-lg group-hover:bg-white transition-colors">
                              {getPolicyIcon(p.lineOfBusiness) && React.createElement(getPolicyIcon(p.lineOfBusiness), { className: "w-4 h-4 text-gray-600" })}
                            </div>
                            <span className="font-bold text-sm text-gray-900">{p.productName}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 font-black text-sm">{formatCurrency(p.premiumBreakdown?.totalPayable || 0)}</td>
                        <td className="py-4 px-4">
                          <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${p.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                            }`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right text-xs text-gray-500 font-medium">{moment(p.createdAt).format('MMM DD, YYYY')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'leads' && <LeadManager />}
      {activeTab === 'forecast' && <CommissionForecast salesTrend={dashboardData.performance.salesTrend} />}
    </div>
  );
};

export default AgentDashboard;