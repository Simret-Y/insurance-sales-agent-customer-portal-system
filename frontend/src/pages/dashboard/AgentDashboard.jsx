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
  XMarkIcon,
  ShieldCheckIcon,
  BoltIcon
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
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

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

  const formatCurrencyBirr = (amount) => {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB',
      maximumFractionDigits: 0
    }).format(amount).replace('ETB', 'Birr');
  };

  const formatCompactBirr = (amount) => {
    if (!amount) return 'Birr 0';
    return `Birr ${Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short', maximumFractionDigits: 1 }).format(amount)}`;
  };

  const getPolicyIcon = (type) => {
    const icons = { motor: RocketLaunchIcon, property: ChartPieIcon, life: StarIcon, default: DocumentTextIcon };
    return icons[type?.toLowerCase()] || icons.default;
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 bg-white/50 dark:bg-secondary-900/50 backdrop-blur-xl rounded-[3rem] border border-secondary-100 dark:border-secondary-800 shadow-premium">
      <div className="relative mb-10">
        <div className="animate-spin rounded-full h-24 w-24 border-t-2 border-b-2 border-accent-500"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <RocketLaunchIcon className="h-8 w-8 text-accent-500 animate-pulse" />
        </div>
      </div>
      <p className="text-secondary-500 dark:text-secondary-400 font-black uppercase tracking-[4px] text-xs animate-pulse">Accessing Agent Command System...</p>
    </div>
  );

  return (
    <div className="space-y-12 font-sans pb-24 animate-fade-in text-secondary-900 dark:text-white transition-colors duration-500">
      {/* Premium Agent Header */}
      <div className="relative overflow-hidden bg-primary-700 text-white p-12 md:p-16 rounded-[3.5rem] shadow-premium">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-accent-500/10 blur-[130px] rounded-full -mr-32 -mt-32 pointer-events-none animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-1/3 h-1/2 bg-white/5 blur-[90px] rounded-full -ml-16 -mb-16 pointer-events-none"></div>

        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-10">
          <div className="max-w-2xl">
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-accent-600 rounded-2xl shadow-xl shadow-accent-600/20">
                  <RocketLaunchIcon className="h-8 w-8 text-white" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-[4px] text-accent-400">Institutional Agent Terminal</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-display font-black tracking-tight leading-none mb-6">
                Agent <span className="text-accent-400">Terminal</span>
              </h1>
              <p className="text-primary-100/70 text-lg font-medium max-w-xl leading-relaxed">
                Performance tracking and portfolio mastery for <span className="text-white font-black">{user.fullName}</span>.
              </p>
            </motion.div>

            <div className="flex flex-wrap gap-5 mt-10">
              <div className="flex items-center gap-4 bg-white/10 dark:bg-black/20 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10 hover:bg-white/15 transition-all group cursor-default">
                <TrophyIcon className="h-5 w-5 text-accent-400 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-black uppercase tracking-widest text-primary-100">Gold Tier Performance</span>
              </div>
              <div className="flex items-center gap-4 bg-accent-500 text-primary-950 px-6 py-3 rounded-2xl font-black shadow-xl shadow-accent-500/20">
                <StarIcon className="h-5 w-5" />
                <span className="text-xs uppercase tracking-widest">Top 5% Institutional Agent</span>
              </div>
            </div>
          </div>

          <div className="bg-white/10 dark:bg-black/40 backdrop-blur-xl p-10 rounded-[3rem] border border-white/20 shadow-2xl min-w-[320px] relative group overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent-500/10 blur-[40px] rounded-full -mr-16 -mt-16 group-hover:scale-125 transition-transform duration-700"></div>
            <p className="text-[10px] font-black text-accent-400 uppercase tracking-[3px] mb-4">Total Fiscal Earnings</p>
            <p className="text-5xl font-display font-black text-white tracking-tighter">{formatCompactBirr(dashboardData.stats.totalCommission)}</p>
            <div className="mt-6 flex items-center gap-3 text-xs font-black text-primary-200 uppercase tracking-widest">
              <div className="p-1.5 bg-status-success/20 rounded-lg">
                <ArrowTrendingUpIcon className="h-4 w-4 text-status-success" />
              </div>
              <span>+12.5% vs Last Period</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Orchestrator */}
      <div className="flex items-center gap-3 p-3 bg-secondary-100 rounded-[3rem] w-fit border border-secondary-200 shadow-inner overflow-x-auto no-scrollbar max-w-full">
        {[
          { id: 'overview', label: 'Systems Overview', icon: ChartBarIcon },
          { id: 'leads', label: 'Lead Station', icon: UserGroupIcon },
          { id: 'forecast', label: 'Earning Forecast', icon: PresentationChartBarIcon },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={clsx(
              "flex items-center gap-4 px-10 py-5 rounded-[2rem] text-[11px] font-black uppercase tracking-[3px] transition-all duration-500 relative group truncate",
              activeTab === tab.id
                ? "bg-white text-primary-900 shadow-premium border border-secondary-200"
                : "text-secondary-400 hover:text-primary-900 hover:bg-white/50"
            )}
          >
            <tab.icon className={clsx("h-6 w-6 transition-colors", activeTab === tab.id ? "text-accent-600" : "text-secondary-300 group-hover:text-primary-900")} />
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'overview' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-12">
            {/* Performance Hierarchy Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { label: 'Gross Revenue', value: formatCompactBirr(dashboardData.stats.totalSales), icon: CurrencyDollarIcon, color: 'bg-status-success', sub: 'Calculated Monthly' },
                { label: 'Active Clients', value: dashboardData.stats.activeClients, icon: UserGroupIcon, color: 'bg-primary-900', sub: 'Managed Portfolio' },
                { label: 'Retention Rate', value: `${dashboardData.stats.clientRetention}%`, icon: ArrowTrendingUpIcon, color: 'bg-accent-600', sub: 'Loyalty Metric' },
                { label: 'Target Alignment', value: `${dashboardData.stats.targetAchievement}%`, icon: TrophyIcon, color: 'bg-status-warning', sub: 'Fiscal Progress' }
              ].map((stat, i) => (
                <motion.div
                  whileHover={{ y: -10 }}
                  key={i}
                  className="group bg-white p-10 rounded-[3.5rem] shadow-premium border border-secondary-100 relative overflow-hidden"
                >
                  <div className={clsx("absolute top-0 right-0 w-24 h-24 opacity-0 group-hover:opacity-100 transition-opacity blur-3xl", stat.color.replace('bg-', 'bg-/5'))}></div>
                  <div className="flex items-center justify-between mb-10">
                    <div className={clsx("p-5 rounded-3xl transition-all duration-500 shadow-sm group-hover:bg-primary-900 group-hover:text-white", stat.color.replace('bg-', 'bg-/10 text-'))}>
                      <stat.icon className="h-8 w-8" />
                    </div>
                  </div>
                  <div className="text-4xl font-display font-black text-primary-900 tracking-tighter mb-4 leading-none">{stat.value}</div>
                  <div className="flex flex-col gap-1">
                    <p className="text-[10px] font-black uppercase tracking-[3px] text-secondary-400 leading-none">{stat.label}</p>
                    <p className="text-[9px] font-bold text-secondary-300 uppercase tracking-widest mt-2">{stat.sub}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Settlement Station */}
            <div className="relative overflow-hidden bg-primary-900 p-12 md:p-16 rounded-[3.5rem] shadow-premium">
              <div className="absolute top-0 right-0 w-1/2 h-full bg-accent-500/10 blur-[130px] rounded-full -mr-32 -mt-32 pointer-events-none animate-pulse"></div>
              <div className="relative z-10 grid lg:grid-cols-3 gap-16 items-center">
                <div className="lg:col-span-2 space-y-12">
                  <div className="flex items-center gap-6">
                    <div className="p-4 bg-accent-500 rounded-3xl shadow-xl shadow-accent-500/20">
                      <BanknotesIcon className="h-8 w-8 text-primary-900" />
                    </div>
                    <div>
                      <h3 className="text-3xl font-display font-black text-white tracking-tight leading-none uppercase tracking-[1px]">Settlement Center</h3>
                      <p className="text-primary-100/40 text-[10px] font-black uppercase tracking-[4px] mt-3">Treasury Tier Management</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                    <div className="p-10 bg-white/5 border border-white/10 rounded-[2.5rem] backdrop-blur-md group hover:bg-white/10 transition-all">
                      <p className="text-primary-100/40 text-[10px] font-black uppercase tracking-[3px] mb-4">Verified Balance</p>
                      <p className="text-5xl font-display font-black text-accent-400 tracking-tighter leading-none">{formatCurrencyBirr(dashboardData.stats.pendingCommission || 0)}</p>
                      <p className="text-[9px] font-black text-accent-400/50 uppercase mt-4 tracking-[2px]">Available for immediate withdrawal</p>
                    </div>
                    <div className="p-8 md:p-10 bg-white/5 border border-white/10 rounded-[2.5rem] backdrop-blur-md group hover:bg-white/10 transition-all min-w-0 flex-1 overflow-hidden flex flex-col justify-center">
                      <p className="text-primary-100/40 text-[10px] font-black uppercase tracking-[3px] mb-4 break-words whitespace-normal leading-normal">Gross Lifetime Earnings</p>
                      <p className="text-4xl lg:text-5xl font-display font-black text-white tracking-tighter leading-none truncate">{formatCompactBirr(dashboardData.stats.totalCommission || 0)}</p>
                      <p className="text-[9px] font-black text-white/30 uppercase mt-4 tracking-[2px] truncate">Aggregate agent yield</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-12 rounded-[3.5rem] shadow-2xl text-center flex flex-col items-center border border-secondary-100 relative group overflow-hidden">
                  <div className="absolute inset-0 bg-primary-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                  <div className="relative z-10 w-full flex flex-col items-center">
                    <div className="w-20 h-20 bg-primary-50 rounded-[2rem] flex items-center justify-center mb-8 shadow-inner">
                      <BoltIcon className="h-10 w-10 text-primary-900" />
                    </div>
                    <p className="text-[10px] font-black text-secondary-400 mb-2 uppercase tracking-[4px]">Withdrawal Threshold</p>
                    <p className="text-3xl font-black text-primary-900 mb-10 font-display tracking-tight leading-none">Birr 100.00</p>
                    <Button
                      className="w-full bg-primary-900 hover:bg-primary-950 text-white font-black py-6 rounded-[1.5rem] shadow-2xl disabled:grayscale disabled:opacity-50 transition-all transform hover:scale-[1.05] active:scale-95 text-xs uppercase tracking-[3px]"
                      disabled={dashboardData.stats.pendingCommission < 100}
                      onClick={async () => {
                        try {
                          const res = await api.post('/agents/commissions/request-payout');
                          toast.success("Settlement cycle initiated.");
                          fetchDashboardData();
                        } catch (err) {
                          toast.error(err.response?.data?.message || "Protocol refusal.");
                          if (err.response?.data?.message?.includes('bank account')) navigate('/dashboard/settings');
                        }
                      }}
                    >
                      Process Yield
                    </Button>
                    {dashboardData.stats.pendingCommission < 100 && (
                      <p className="mt-8 text-[10px] uppercase font-black tracking-[3px] text-secondary-400 leading-relaxed">
                        Deficit: <span className="text-primary-900">Birr {(100 - dashboardData.stats.pendingCommission).toFixed(2)}</span> <br /> to authorize settlement
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Visual Analytics */}
              <div className="space-y-8">
                <h3 className="text-2xl font-display font-black text-primary-900 px-4 uppercase tracking-[2px] leading-none">Yield Projections</h3>
                <div className="bg-white p-10 rounded-[3.5rem] shadow-premium border border-secondary-100">
                  <div className="h-[360px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={dashboardData.performance.salesTrend}>
                        <defs>
                          <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#00a2c7" stopOpacity={0.15} />
                            <stop offset="95%" stopColor="#00a2c7" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#94A3B8' }} dy={15} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#94A3B8' }} dx={-15} />
                        <Tooltip
                          contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)', padding: '24px', backgroundColor: '#00a2c7', color: '#fff' }}
                          itemStyle={{ color: '#fff', fontSize: '10px', fontWeight: 900, textTransform: 'uppercase' }}
                        />
                        <Area type="monotone" dataKey="sales" stroke="#00a2c7" strokeWidth={5} fillOpacity={1} fill="url(#colorSales)" />
                        <Area type="monotone" dataKey="commission" stroke="#fdc010" strokeWidth={3} fill="transparent" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                <h3 className="text-2xl font-display font-black text-primary-900 px-4 uppercase tracking-[2px] leading-none">Portfolio Synthesis</h3>
                <div className="bg-white p-10 rounded-[3.5rem] shadow-premium border border-secondary-100 h-full">
                  <div className="h-[360px] flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={dashboardData.performance.productMix}
                          innerRadius={80}
                          outerRadius={115}
                          paddingAngle={10}
                          dataKey="value"
                          stroke="none"
                        >
                          {dashboardData.performance.productMix.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={['#00a2c7', '#fdc010', '#0088aa', '#bd8109'][index % 4]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{ borderRadius: '16px', border: 'none', backgroundColor: '#00a2c7', color: '#fff' }}
                        />
                        <Legend verticalAlign="bottom" align="center" iconType="circle" wrapperStyle={{ paddingTop: '40px', fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '2px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>

            {/* Sales Registry */}
            <div className="space-y-8">
              <div className="flex justify-between items-end px-4">
                <div>
                  <h3 className="text-3xl font-display font-black text-primary-900 leading-none tracking-tight">Enterprise Sales Ledger</h3>
                  <p className="text-secondary-400 font-bold text-[10px] uppercase tracking-[3px] mt-3 italic shadow-inner bg-secondary-50 w-fit px-4 py-1.5 rounded-full">Institutional Protocol Active</p>
                </div>
                <button
                  onClick={() => navigate('/dashboard/policies')}
                  className="text-[11px] font-black text-accent-600 uppercase tracking-widest hover:text-accent-700 transition-colors"
                >
                  Full Ledger Registry
                </button>
              </div>

              <div className="bg-white rounded-[3.5rem] shadow-premium border border-secondary-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-secondary-50/50 border-b border-secondary-100">
                        <th className="py-8 px-12 text-[10px] font-black uppercase tracking-[3px] text-secondary-400">Verification ID</th>
                        <th className="py-8 px-12 text-[10px] font-black uppercase tracking-[3px] text-secondary-400">Asset Type</th>
                        <th className="py-8 px-12 text-[10px] font-black uppercase tracking-[3px] text-secondary-400">Gross Premium</th>
                        <th className="py-8 px-12 text-[10px] font-black uppercase tracking-[3px] text-secondary-400">Authorization</th>
                        <th className="py-8 px-12 text-[10px] font-black uppercase tracking-[3px] text-secondary-400 text-right">Registry Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-secondary-50 font-display">
                      {dashboardData.recentPolicies.map(p => (
                        <tr key={p._id} className="hover:bg-secondary-50/30 transition-all duration-500 group cursor-pointer" onClick={() => navigate(`/dashboard/policies/${p._id}`)}>
                          <td className="py-8 px-12 font-mono text-xs font-black text-primary-900">{p.policyNumber}</td>
                          <td className="py-8 px-12">
                            <div className="flex items-center gap-6">
                              <div className="p-4 bg-secondary-50 rounded-2xl group-hover:scale-110 group-hover:bg-primary-900 group-hover:text-white transition-all duration-500 shadow-sm border border-secondary-100">
                                {getPolicyIcon(p.lineOfBusiness) && React.createElement(getPolicyIcon(p.lineOfBusiness), { className: "w-6 h-6" })}
                              </div>
                              <span className="font-black text-base text-primary-900 tracking-tight uppercase leading-none">{p.productName}</span>
                            </div>
                          </td>
                          <td className="py-8 px-12 font-display font-black text-lg text-primary-900 leading-none">{formatCurrencyBirr(p.premiumBreakdown?.totalPayable || 0)}</td>
                          <td className="py-8 px-12">
                            <span className={clsx(
                              "px-5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[3px] leading-none shadow-sm",
                              p.status === 'active' ? 'bg-status-success text-white' : 'bg-status-warning text-white'
                            )}>
                              {p.status}
                            </span>
                          </td>
                          <td className="py-8 px-12 text-right text-[10px] text-secondary-400 font-black uppercase tracking-widest">{moment(p.createdAt).format('MMM DD, YYYY')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'leads' && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><LeadManager /></motion.div>}
        {activeTab === 'forecast' && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><CommissionForecast salesTrend={dashboardData.performance.salesTrend} /></motion.div>}
      </AnimatePresence>
    </div>
  );
};

export default AgentDashboard;