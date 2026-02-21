import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import api from "../../services/api";
import {
  ShieldCheckIcon,
  DocumentCheckIcon,
  CurrencyDollarIcon,
  ExclamationTriangleIcon,
  PlusIcon,
  ArrowTrendingUpIcon,
  BellAlertIcon,
  ClockIcon,
  CalendarIcon,
  HeartIcon,
  HomeIcon,
  TruckIcon,
  DevicePhoneMobileIcon,
  ChatBubbleLeftRightIcon,
  QuestionMarkCircleIcon,
  ArrowRightIcon,
  GiftIcon,
  UserGroupIcon,
  ArrowPathIcon,
  ArchiveBoxIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  BoltIcon,
  SparklesIcon
} from "@heroicons/react/24/outline";
import {
  LineChart, Line, PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import PolicyCard from "../../components/features/PolicyCard";
import { toast } from "react-toastify";
import moment from "moment";
import { useAuth } from "../../context/AuthContext";
import { formatBirrCompact, formatCompactNumber } from "../../utils/formatters";
import AIAdvisor from "../../components/dashboard/customer/AIAdvisor";
import LoyaltyStatus from "../../components/dashboard/customer/LoyaltyStatus";
import ReferralPortal from "../../components/dashboard/customer/ReferralPortal";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

const CustomerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [dashboardData, setDashboardData] = useState({
    stats: {
      totalPolicies: 0,
      activePolicies: 0,
      pendingClaims: 0,
      totalCoverage: 0,
      premiumDue: 0,
      daysToRenewal: 30,
      claimSuccessRate: 0,
      savings: 0
    },
    recentPolicies: [],
    upcomingPayments: [],
    claimsHistory: [],
    recommendations: [],
    alerts: [],
    quickActions: [],
    loyalty: { points: 0, tier: 'bronze', history: [] },
    aiAdvisor: { recommendations: [], riskLevel: 'low' },
    family: []
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, policiesRes, paymentsRes, claimsRes, loyaltyRes] = await Promise.all([
        api.get("/dashboard/customer/stats"),
        api.get("/policies/search", { params: { limit: 4 } }),
        api.get("/payments/upcoming"),
        api.get("/claims/my-claims?limit=3"),
        api.get("/loyalty/my-rewards")
      ]);

      setDashboardData({
        stats: statsRes.data.stats || {},
        recentPolicies: policiesRes.data.policies || [],
        upcomingPayments: paymentsRes.data.payments || [],
        claimsHistory: claimsRes.data.claims || [],
        recommendations: statsRes.data.recommendations || [],
        alerts: statsRes.data.alerts || [],
        quickActions: statsRes.data.stats?.quickActions || [
          { id: 1, title: 'File Claim', icon: 'document', link: '/dashboard/claims/new', color: 'primary' },
          { id: 2, title: 'Make Payment', icon: 'currency', link: '/dashboard/payments', color: 'accent' },
          { id: 3, title: 'Contact Agent', icon: 'chat', link: '/contact', color: 'primary-light' },
          { id: 4, title: 'Loyalty Rewards', icon: 'gift', link: '/dashboard?tab=rewards', color: 'accent-light' }
        ],
        loyalty: loyaltyRes.data.loyalty || { points: 0, tier: 'bronze' }
      });
    } catch (error) {
      console.error("Failed to fetch dashboard data", error);
      toast.error("Unable to load your dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    if (tab && ['overview', 'policies', 'ai_advisor', 'rewards'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [location.search]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getPolicyIcon = (policyType) => {
    const icons = {
      'motor': TruckIcon,
      'property': HomeIcon,
      'life': HeartIcon,
      'health': HeartIcon,
      'travel': DevicePhoneMobileIcon,
      'default': ShieldCheckIcon
    };
    return icons[policyType?.toLowerCase()] || icons.default;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 bg-white/50 dark:bg-secondary-900/50 backdrop-blur-xl rounded-[3rem] border border-secondary-100 dark:border-secondary-800 shadow-premium">
        <div className="relative mb-10">
          <div className="animate-spin rounded-full h-24 w-24 border-t-2 border-b-2 border-accent-500"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <ShieldCheckIcon className="h-8 w-8 text-accent-500 animate-pulse" />
          </div>
        </div>
        <p className="text-secondary-500 dark:text-secondary-400 font-black uppercase tracking-[4px] text-xs animate-pulse">Orchestrating Personalized Portfolio...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 font-sans animate-fade-in pb-24 text-secondary-900 dark:text-white transition-colors duration-500">
      {/* Enterprise Header */}
      <div className="relative overflow-hidden bg-primary-700 text-white p-8 md:p-16 rounded-[3.5rem] shadow-premium">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-accent-500/10 blur-[130px] rounded-full -mr-32 -mt-32 pointer-events-none animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-1/3 h-1/2 bg-white/5 blur-[90px] rounded-full -ml-16 -mb-16 pointer-events-none"></div>

        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-10">
          <div className="max-w-3xl">
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-accent-600 rounded-2xl shadow-xl shadow-accent-600/20">
                  <ShieldCheckIcon className="h-8 w-8 text-white" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-[4px] text-accent-400">Institutional Portfolio System</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-display font-black tracking-tight leading-none mb-6">
                Client <span className="text-accent-400">Territory</span>
              </h1>
              <p className="text-primary-100/70 text-lg font-medium max-w-xl leading-relaxed">
                Welcome, <span className="text-white font-black">{user?.fullName}</span>. Your aggregate coverage is verified at <span className="text-accent-400 font-black">{formatBirrCompact(dashboardData.stats.totalCoverage || 0)}</span>.
              </p>
            </motion.div>

            <div className="flex flex-wrap gap-5 mt-10">
              <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10 hover:bg-white/15 transition-all group cursor-default">
                <BoltIcon className="h-5 w-5 text-accent-400 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-black uppercase tracking-widest text-primary-100">
                  {dashboardData.stats.activePolicies} Strategic Nodes Active
                </span>
              </div>
              {dashboardData.stats.savings > 0 && (
                <div className="flex items-center gap-4 bg-accent-500 text-primary-950 px-6 py-3 rounded-2xl font-black shadow-xl shadow-accent-500/20">
                  <ArrowTrendingUpIcon className="h-5 w-5" />
                  <span className="text-xs uppercase tracking-widest">
                    {formatBirrCompact(dashboardData.stats.savings)} Fiscal Yield
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-5 w-full lg:w-auto">
            <Link to="/products" className="w-full lg:w-auto">
              <button className="btn-accent h-16 px-6 sm:px-10 rounded-[1.5rem] shadow-[0_0_20px_rgba(245,158,11,0.3)] w-full">
                <PlusIcon className="h-6 w-6 mr-3 flex-shrink-0" />
                <span className="truncate">Acquire Asset</span>
              </button>
            </Link>
            <Link to="/faqs" className="w-full lg:w-auto">
              <button className="glass-card bg-white/10 text-white h-16 px-6 sm:px-10 rounded-[1.5rem] border border-white/20 hover:bg-white/20 transition-all font-black uppercase tracking-widest text-xs flex items-center justify-center w-full">
                <QuestionMarkCircleIcon className="h-6 w-6 mr-3 flex-shrink-0" />
                <span className="truncate">Terminal Support</span>
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Navigation Orchestrator */}
      <div className="flex items-center gap-3 p-3 bg-white/50 dark:bg-secondary-900/50 backdrop-blur-xl rounded-[3rem] w-fit border border-secondary-200 dark:border-secondary-800 shadow-premium overflow-x-auto no-scrollbar max-w-full">
        {[
          { id: 'overview', label: 'Systems Overview', icon: HomeIcon },
          { id: 'policies', label: 'Registry Portfolio', icon: ArchiveBoxIcon },
          { id: 'ai_advisor', label: 'Neural Advisor', icon: SparklesIcon },
          { id: 'rewards', label: 'Yield Rewards', icon: GiftIcon },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={clsx(
              "flex items-center gap-4 px-6 sm:px-10 py-5 rounded-[2rem] text-[11px] font-black uppercase tracking-[3px] transition-all duration-500 relative group truncate flex-shrink-0",
              activeTab === tab.id
                ? "bg-primary-950 dark:bg-accent-600 text-white shadow-premium"
                : "text-secondary-400 dark:text-secondary-500 hover:text-primary-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/5"
            )}
          >
            <tab.icon className={clsx("h-6 w-6 transition-colors", activeTab === tab.id ? "text-accent-400 dark:text-white" : "text-secondary-300 group-hover:text-primary-900")} />
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'overview' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-12">
            {/* Real-time Intel Alerts */}
            {dashboardData.alerts.length > 0 && (
              <div className="space-y-4">
                {dashboardData.alerts.map(alert => (
                  <div
                    key={alert.id}
                    className={clsx(
                      "p-8 rounded-[2.5rem] border-l-4 shadow-premium backdrop-blur-xl border border-secondary-100 dark:border-secondary-800 transition-all hover:scale-[1.01]",
                      alert.type === 'warning' ? 'bg-status-warning/5 dark:bg-status-warning/10 border-status-warning' :
                        alert.type === 'info' ? 'bg-status-info/5 dark:bg-status-info/10 border-status-info' :
                          'bg-primary-50 dark:bg-primary-900/20 border-primary-900 dark:border-primary-400'
                    )}
                  >
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                      <div className="flex items-center gap-6">
                        <div className={clsx(
                          "p-4 rounded-2xl shadow-lg",
                          alert.type === 'warning' ? 'bg-status-warning text-white' :
                            alert.type === 'info' ? 'bg-status-info text-white' :
                              'bg-primary-900 dark:bg-primary-400 text-white'
                        )}>
                          <BellAlertIcon className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="font-display font-black text-primary-900 dark:text-white text-lg tracking-tight uppercase leading-none">{alert.message}</p>
                          <p className="text-[10px] text-secondary-400 font-black uppercase tracking-[2px] mt-2">Active Strategic Warning</p>
                        </div>
                      </div>
                      {alert.link && (
                        <Link to={alert.link}>
                          <button className="bg-primary-950 dark:bg-white text-white dark:text-primary-950 h-12 px-8 rounded-xl font-black uppercase tracking-widest text-[10px] hover:shadow-neon transition-shadow">
                            Execute Command <ArrowRightIcon className="h-4 w-4 ml-2" />
                          </button>
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Performance Hierarchy Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { label: 'Active Coverage', value: dashboardData.stats.totalPolicies, sub: `${dashboardData.stats.activePolicies} Strategic Nodes`, icon: ShieldCheckIcon, color: "bg-primary-900" },
                { label: 'Renewal Latency', value: dashboardData.stats.daysToRenewal || '—', sub: 'Calculated Variance', icon: ClockIcon, color: "bg-status-warning" },
                { label: 'Premium Load', value: formatBirrCompact(dashboardData.stats.premiumDue || 0), sub: dashboardData.stats.premiumDue > 0 ? 'Action Required' : 'Registry Synchronized', icon: CurrencyDollarIcon, color: dashboardData.stats.premiumDue > 0 ? "bg-accent-600" : "bg-status-success" },
                { label: 'Claims Integrated', value: dashboardData.stats.pendingClaims, sub: `${dashboardData.stats.claimSuccessRate}% Reliability`, icon: ExclamationTriangleIcon, color: "bg-primary-900" }
              ].map((stat, i) => (
                <motion.div
                  whileHover={{ y: -10 }}
                  key={i}
                  className="group bg-white dark:bg-secondary-900 p-10 rounded-[3.5rem] shadow-premium border border-secondary-100 dark:border-secondary-800 relative overflow-hidden transition-colors"
                >
                  <div className={clsx("absolute top-0 right-0 w-24 h-24 opacity-0 group-hover:opacity-100 transition-opacity blur-3xl", stat.color.replace('bg-', 'bg-/5'))}></div>
                  <div className="flex items-center justify-between mb-10">
                    <div className={clsx("p-5 rounded-3xl transition-all duration-500 shadow-sm group-hover:bg-primary-950 dark:group-hover:bg-accent-600 group-hover:text-white", stat.color.replace('bg-', 'bg-/10 text-'))}>
                      <stat.icon className="h-8 w-8" />
                    </div>
                  </div>
                  <div className="text-4xl font-display font-black text-primary-900 dark:text-white leading-none mb-4 tracking-tighter">{stat.value}</div>
                  <div className="flex flex-col gap-1">
                    <p className="text-[10px] font-black uppercase tracking-[3px] text-secondary-400 leading-none">{stat.label}</p>
                    <p className="text-[9px] font-bold text-secondary-300 uppercase tracking-widest mt-2">{stat.sub}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              {/* Asset Registry Feed */}
              <div className="lg:col-span-2 space-y-8">
                <div className="flex justify-between items-end px-4">
                  <div>
                    <h3 className="text-3xl font-display font-black text-primary-900 dark:text-white leading-none tracking-tight">Instrument Registry</h3>
                    <p className="text-secondary-400 font-black text-[10px] uppercase tracking-[3px] mt-3 italic">Live Functional Overlays</p>
                  </div>
                  <button onClick={() => setActiveTab('policies')} className="text-[11px] font-black text-accent-600 uppercase tracking-widest hover:text-accent-700 transition-colors">
                    Institutional Portfolio
                  </button>
                </div>

                <div className="space-y-4">
                  {dashboardData.recentPolicies.length > 0 ? (
                    dashboardData.recentPolicies.map(p => {
                      const PolicyIcon = getPolicyIcon(p.lineOfBusiness || p.policyType);
                      return (
                        <motion.div
                          whileHover={{ x: 10 }}
                          key={p._id}
                          className="group flex justify-between items-center p-8 bg-white dark:bg-secondary-900 rounded-[2.5rem] border border-secondary-100 dark:border-secondary-800 shadow-premium hover:border-accent-600/20 transition-all"
                        >
                          <div className="flex items-center gap-8">
                            <div className="p-5 bg-secondary-50 dark:bg-secondary-800 rounded-[1.5rem] group-hover:scale-110 group-hover:bg-primary-950 dark:group-hover:bg-accent-600 group-hover:text-white transition-all duration-500 shadow-inner">
                              <PolicyIcon className="h-8 w-8" />
                            </div>
                            <div>
                              <p className="font-display font-black text-primary-900 dark:text-white text-xl leading-tight group-hover:text-accent-600 transition-colors uppercase tracking-tight">{p.productName}</p>
                              <p className="text-[10px] text-secondary-400 dark:text-secondary-500 font-black uppercase tracking-[3px] mt-2 italic shadow-inner bg-secondary-50 dark:bg-secondary-800 w-fit px-3 py-1 rounded-full">{p.policyNumber}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-display font-black text-primary-900 dark:text-white tracking-tighter">{formatCurrency(p.premiumBreakdown?.totalPayable || 0)}</p>
                            <Link to={`/dashboard/policies/${p._id}`} className="inline-flex items-center gap-3 mt-3 text-[10px] font-black text-accent-600 uppercase tracking-widest hover:text-accent-700 transition-all group-hover:gap-5">
                              Audit Node <ArrowRightIcon className="h-4 w-4" />
                            </Link>
                          </div>
                        </motion.div>
                      );
                    })
                  ) : (
                    <div className="py-24 text-center bg-secondary-50/50 dark:bg-secondary-900/50 rounded-[3.5rem] border-2 border-dashed border-secondary-200 dark:border-secondary-800">
                      <ArchiveBoxIcon className="h-16 w-16 text-secondary-200 dark:text-secondary-700 mx-auto mb-6 opacity-30" />
                      <p className="text-secondary-400 font-black uppercase tracking-[4px] text-xs">Zero Operational Nodes Detected</p>
                      <Link to="/products">
                        <button className="btn-accent mt-8 h-14 px-10">Initialize New Node</button>
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              {/* Terminal Interventions */}
              <div className="space-y-10">
                <h3 className="text-2xl font-display font-black text-primary-900 dark:text-white px-4 tracking-tight leading-none uppercase tracking-[2px]">Intervention Hub</h3>
                <div className="grid grid-cols-1 gap-6">
                  {dashboardData.quickActions.map(action => (
                    <Link
                      key={action.id}
                      to={action.link}
                      className="group flex items-center p-6 bg-white dark:bg-secondary-900 rounded-[2.5rem] border border-secondary-100 dark:border-secondary-800 shadow-premium hover:shadow-premium-hover transition-all duration-500 overflow-hidden relative"
                    >
                      <div className={clsx(
                        "p-4 rounded-2xl transition-all duration-500 group-hover:scale-110 shadow-xl",
                        action.color === 'primary' ? 'bg-primary-950 text-white' :
                          action.color === 'accent' ? 'bg-status-success text-white' :
                            action.color === 'primary-light' ? 'bg-accent-600 text-white' :
                              'bg-primary-500 text-white'
                      )}>
                        {action.icon === 'gift' ? <GiftIcon className="h-6 w-6" /> :
                          action.icon === 'document' ? <DocumentCheckIcon className="h-6 w-6" /> :
                            action.icon === 'currency' ? <CurrencyDollarIcon className="h-6 w-6" /> :
                              <ChatBubbleLeftRightIcon className="h-6 w-6" />}
                      </div>
                      <div className="ml-6">
                        <span className="block font-display font-black text-primary-900 dark:text-white tracking-tight text-lg uppercase leading-tight">{action.title}</span>
                        <span className="text-[9px] text-secondary-400 dark:text-secondary-500 font-black uppercase tracking-widest mt-1 block group-hover:text-accent-600 transition-colors">Institutional Protocol</span>
                      </div>
                      <ArrowRightIcon className="ml-auto h-6 w-6 text-secondary-200 dark:text-secondary-700 group-hover:text-accent-500 group-hover:translate-x-2 transition-all" />
                    </Link>
                  ))}
                </div>

                {/* Ecosystem Yield Terminal */}
                <div className="relative overflow-hidden bg-primary-950 dark:bg-secondary-900 p-10 rounded-[3.5rem] shadow-premium text-white group hover:bg-black/40 transition-all duration-700 border border-white/5">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-accent-500/10 blur-[60px] rounded-full -mr-24 -mt-24 group-hover:scale-125 transition-transform"></div>
                  <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-10">
                      <div className="p-3 bg-accent-600 rounded-2xl shadow-xl shadow-accent-600/20">
                        <GiftIcon className="w-8 h-8 text-white" />
                      </div>
                      <h4 className="text-2xl font-display font-black tracking-tight leading-none">Synergy <br />Distributions</h4>
                    </div>

                    {(() => {
                      const pendingCount = (dashboardData.loyalty?.referrals || []).filter(r => r.status === 'policy_purchased').length;
                      const earnings = pendingCount * 100;
                      return (
                        <div className="space-y-10">
                          <div className="flex flex-col gap-2 border-b border-white/10 pb-6">
                            <p className="text-primary-100/40 text-[9px] font-black uppercase tracking-[3px]">Accumulated Liquidity</p>
                            <p className="text-4xl font-display font-black text-accent-400 leading-none tracking-tighter">ETB {earnings.toLocaleString()}</p>
                          </div>
                          <button
                            className="btn-accent w-full h-16 shadow-2xl disabled:opacity-50"
                            disabled={earnings < 100}
                            onClick={async () => {
                              try {
                                const res = await api.post('/loyalty/refer/request-payout');
                                toast.success("Distribution cycle initiated.");
                                fetchDashboardData();
                              } catch (err) {
                                toast.error(err.response?.data?.message || "Protocol refusal.");
                                if (err.response?.data?.message?.includes('bank account')) {
                                  navigate('/dashboard/settings');
                                }
                              }
                            }}
                          >
                            Execute Disbursement
                          </button>
                          <p className="text-[10px] text-center text-primary-100/20 font-black uppercase tracking-[4px]">Verified Settlement Ledger Active</p>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'ai_advisor' && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-8 glass-card rounded-[3rem] border border-secondary-200 dark:border-secondary-800"><AIAdvisor /></motion.div>}

        {activeTab === 'rewards' && (
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} className="space-y-12">
            <LoyaltyStatus
              loyalty={dashboardData.loyalty}
              onUpdate={(newLoyalty) => setDashboardData(prev => ({ ...prev, loyalty: newLoyalty }))}
            />
            <ReferralPortal
              user={user}
              loyalty={dashboardData.loyalty}
              onUpdate={(newLoyalty) => setDashboardData(prev => ({ ...prev, loyalty: newLoyalty }))}
            />
          </motion.div>
        )}

        {activeTab === 'policies' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-8">
            <h1 className="text-3xl font-display font-black text-primary-900 dark:text-white px-4">Portfolio Mastery</h1>
            <div className="grid grid-cols-1 gap-6">
              {dashboardData.recentPolicies.map(policy => {
                const PolicyIcon = getPolicyIcon(policy.lineOfBusiness || policy.policyType);
                return (
                  <div key={policy._id} className="group p-10 bg-white dark:bg-secondary-900 rounded-[3rem] border border-secondary-100 dark:border-secondary-800 shadow-premium hover:border-primary-900 dark:hover:border-accent-600 transition-all duration-500 flex flex-col md:flex-row justify-between items-center gap-10">
                    <div className="flex items-center gap-10">
                      <div className="p-8 bg-secondary-50 dark:bg-secondary-800 rounded-[2.5rem] shadow-inner group-hover:bg-primary-950 dark:group-hover:bg-accent-600 group-hover:text-white transition-all duration-700">
                        <PolicyIcon className="h-10 w-10" />
                      </div>
                      <div className="space-y-3">
                        <h4 className="text-3xl font-display font-black text-primary-900 dark:text-white leading-tight group-hover:text-accent-600 transition-colors uppercase tracking-tight">{policy.productName}</h4>
                        <div className="flex items-center gap-4">
                          <span className="text-secondary-400 dark:text-secondary-500 font-black uppercase tracking-[3px] text-[10px] bg-secondary-50 dark:bg-secondary-800 px-4 py-1.5 rounded-full">{policy.policyNumber}</span>
                          <span className={clsx(
                            "px-5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[3px] shadow-sm",
                            policy.status === 'active' ? 'bg-status-success text-white' :
                              policy.status === 'under_review' ? 'bg-accent-600 text-white' :
                                'bg-status-warning text-white'
                          )}>
                            {policy.status === 'under_review' ? 'In Analysis' : policy.status}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-center md:text-right space-y-6">
                      <p className="text-4xl font-display font-black text-primary-900 dark:text-white tracking-tighter leading-none">{formatCurrency(policy.premiumBreakdown?.totalPayable || 0)}</p>
                      <Link to={`/dashboard/policies/${policy._id}`}>
                        <button className="bg-primary-950 dark:bg-accent-600 text-white rounded-2xl h-14 px-10 font-black uppercase tracking-widest text-[10px] shadow-2xl transition-all transform hover:scale-110 active:scale-90 flex items-center justify-center">
                          Configure Node <ArrowRightIcon className="h-4 w-4 ml-3" />
                        </button>
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Additional Components and Utilities for Enhanced Dashboard

// Dashboard Analytics Component
export const DashboardAnalytics = ({ data, timeRange = '30d' }) => {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/analytics/dashboard?period=${timeRange}`);
      setAnalyticsData(response.data);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="py-24 flex flex-col items-center justify-center bg-white/50 dark:bg-secondary-900/50 backdrop-blur-xl rounded-[3rem] border border-secondary-200 dark:border-secondary-800">
      <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-accent-500 mb-6"></div>
      <p className="text-secondary-400 font-black uppercase tracking-[4px] text-[10px] animate-pulse">Orchestrating Analytical Lattice...</p>
    </div>
  );

  return (
    <div className="space-y-12 animate-fade-in transition-colors duration-500">
      {/* Institutional Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <KPICard
          title="Consensus Satisfaction"
          value={analyticsData?.metrics?.satisfaction || "94%"}
          change="+2.1%"
          trend="up"
          icon={<HeartIcon className="h-7 w-7" />}
          color="green"
        />
        <KPICard
          title="Retention Fidelity"
          value={analyticsData?.metrics?.retentionRate || "0%"}
          change={null}
          trend={null}
          icon={<ShieldCheckIcon className="h-7 w-7" />}
          color="blue"
        />
        <KPICard
          title="Claim Latency"
          value={analyticsData?.metrics?.processingTime || "2.3d"}
          change="-0.4d"
          trend="up"
          icon={<ClockIcon className="h-7 w-7" />}
          color="orange"
        />
        <KPICard
          title="Active Registry"
          value={analyticsData?.metrics?.activeCustomers || 0}
          change={null}
          trend={null}
          icon={<DevicePhoneMobileIcon className="h-7 w-7" />}
          color="purple"
        />
      </div>

      {/* Synergistic Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="bg-white p-10 rounded-[3.5rem] shadow-premium border border-secondary-100">
          <h3 className="text-xl font-display font-black text-primary-900 mb-10 flex items-center gap-3 lowercase tracking-widest">
            <ArrowTrendingUpIcon className="h-6 w-6 text-accent-600" />
            Fiscal Progression
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analyticsData?.charts?.revenueTrend || []}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00a2c7" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#00a2c7" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 900 }}
                  tickFormatter={(tick) => moment(tick).format('MMM D')}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 900 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#00a2c7', border: 'none', borderRadius: '20px', padding: '20px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }}
                  itemStyle={{ color: '#fff', fontWeight: 900, textTransform: 'uppercase', fontSize: '10px' }}
                />
                <Area type="monotone" dataKey="value" stroke="#00a2c7" strokeWidth={5} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-10 rounded-[3.5rem] shadow-premium border border-secondary-100">
          <h3 className="text-xl font-display font-black text-primary-900 mb-10 flex items-center gap-3 lowercase tracking-widest">
            <ArchiveBoxIcon className="h-6 w-6 text-accent-600" />
            Registry Synthesis
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analyticsData?.charts?.policyDistribution || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={105}
                  paddingAngle={10}
                  dataKey="value"
                  stroke="none"
                >
                  {(analyticsData?.charts?.policyDistribution || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#00a2c7', '#fdc010', '#0088aa', '#bd8109', '#004b5f'][index % 5]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#00a2c7', border: 'none', borderRadius: '16px', color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Operational Audit Feed */}
      <div className="space-y-8">
        <h3 className="text-2xl font-display font-black text-primary-900 px-6 uppercase tracking-[3px] leading-none">Operational Audit</h3>
        <div className="grid grid-cols-1 gap-4">
          {analyticsData?.recentActivity?.map((activity, index) => (
            <motion.div
              whileHover={{ x: 10 }}
              key={index}
              className="flex items-center gap-8 p-8 bg-white border border-secondary-100 rounded-[2.5rem] shadow-premium group transition-all"
            >
              <div className={clsx(
                "p-4 rounded-2xl shadow-lg transition-transform group-hover:scale-110",
                activity.type === 'policy_created' ? 'bg-status-success text-white' :
                  activity.type === 'claim_submitted' ? 'bg-status-warning text-white' :
                    activity.type === 'payment_received' ? 'bg-status-info text-white' :
                      'bg-primary-900 text-white'
              )}>
                {activity.type === 'policy_created' && <ShieldCheckIcon className="h-6 w-6" />}
                {activity.type === 'claim_submitted' && <ExclamationTriangleIcon className="h-6 w-6" />}
                {activity.type === 'payment_received' && <CurrencyDollarIcon className="h-6 w-6" />}
              </div>
              <div className="flex-1">
                <p className="text-lg font-black text-primary-900 leading-tight uppercase tracking-tight">{activity.description}</p>
                <p className="text-[10px] text-secondary-400 font-bold uppercase tracking-[2px] mt-2 italic">{moment(activity.timestamp).fromNow()}</p>
              </div>
            </motion.div>
          )) || <div className="p-20 text-center bg-secondary-50 border-2 border-dashed border-secondary-200 rounded-[3rem] text-secondary-300 font-black uppercase tracking-[4px]">Audit Registry Vacant</div>}
        </div>
      </div>
    </div>
  );
};

// High-Fidelity KPI Card Component
export const KPICard = ({ title, value, change, trend, icon, color }) => {
  const colorMap = {
    green: 'bg-status-success text-white shadow-status-success/20',
    blue: 'bg-primary-900 text-white shadow-primary-900/20',
    orange: 'bg-status-warning text-white shadow-status-warning/20',
    purple: 'bg-accent-600 text-white shadow-accent-600/20',
    red: 'bg-status-error text-white shadow-status-error/20'
  };

  return (
    <motion.div whileHover={{ y: -5 }} className="bg-white p-6 md:p-8 rounded-[3rem] shadow-premium border border-secondary-100 relative group overflow-hidden">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-3 min-w-0 flex-1">
          <p className="text-[10px] font-black text-secondary-400 uppercase tracking-widest leading-normal mb-4 break-words whitespace-normal">{title}</p>
          <p className="text-4xl font-display font-black text-primary-900 leading-none tracking-tighter truncate">{value}</p>
          {change && (
            <div className={`flex items-center gap-2 mt-4 text-[10px] font-black uppercase tracking-widest ${trend === 'up' ? 'text-status-success' : 'text-status-error'
              }`}>
              {trend === 'up' ? (
                <ArrowTrendingUpIcon className="h-4 w-4" />
              ) : (
                <ArrowTrendingDownIcon className="h-4 w-4" />
              )}
              <span>{change} Integrated</span>
            </div>
          )}
        </div>
        <div className={clsx("p-5 rounded-[2rem] transition-all group-hover:scale-110", colorMap[color])}>
          {icon}
        </div>
      </div>
    </motion.div>
  );
};

// Enterprise Search Shell
export const AdvancedSearch = ({ onSearch, filters, placeholder = "Search Registry ID...", className }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilters, setActiveFilters] = useState({});
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  const handleSearch = () => {
    onSearch({
      query: searchTerm,
      filters: activeFilters
    });
  };

  const updateFilter = (key, value) => {
    setActiveFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  return (
    <Card className={className || "p-8 md:p-10 rounded-[3rem] shadow-premium border border-secondary-100 mb-10"}>
      <div className="space-y-6 md:space-y-8 flex flex-col w-full h-full">
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 w-full h-full">
          <div className="flex-1 relative group w-full">
            <MagnifyingGlassIcon className="absolute left-6 top-1/2 transform -translate-y-1/2 h-6 w-6 text-secondary-400 group-hover:text-primary-900 transition-colors" />
            <input
              type="text"
              placeholder={placeholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full pl-16 pr-8 py-5 bg-secondary-50 border border-secondary-100 rounded-3xl focus:ring-4 focus:ring-primary-900/5 focus:border-primary-900 focus:bg-white transition-all text-primary-900 font-bold placeholder:text-secondary-300 shadow-inner"
            />
          </div>
          <div className="flex gap-4 w-full lg:w-auto h-full items-stretch shrink-0">
            <Button onClick={handleSearch} className="flex-1 lg:flex-none px-6 lg:px-12 bg-primary-900 text-white rounded-3xl font-black uppercase tracking-widest text-xs shadow-2xl shrink-0 h-[66px]">
              Execute Search
            </Button>
            <Button
              variant="outline"
              onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
              className="w-[66px] h-[66px] rounded-3xl border-secondary-200 flex items-center justify-center bg-white hover:bg-secondary-50 shrink-0"
            >
              <FunnelIcon className="h-6 w-6 text-secondary-500" />
            </Button>
          </div>
        </div>

        <AnimatePresence>
          {isAdvancedOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="border-t border-secondary-50 pt-8 overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div>
                  <label className="block text-[10px] font-black uppercase text-secondary-400 tracking-[3px] mb-4">Date Constraint</label>
                  <div className="space-y-3">
                    <input type="date" onChange={(e) => updateFilter('dateFrom', e.target.value)} className="w-full px-5 py-3 bg-secondary-50 border border-secondary-100 rounded-2xl focus:ring-2 focus:ring-primary-900 outline-none font-bold text-sm" />
                    <input type="date" onChange={(e) => updateFilter('dateTo', e.target.value)} className="w-full px-5 py-3 bg-secondary-50 border border-secondary-100 rounded-2xl focus:ring-2 focus:ring-primary-900 outline-none font-bold text-sm" />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-secondary-400 tracking-[3px] mb-4">Integrity Status</label>
                  <select onChange={(e) => updateFilter('status', e.target.value)} className="w-full px-5 py-4 bg-secondary-50 border border-secondary-100 rounded-3xl focus:ring-2 focus:ring-primary-900 outline-none font-bold text-sm">
                    <option value="">Global Hierarchy</option>
                    <option value="active">Active Nodes</option>
                    <option value="pending">Analysis Pending</option>
                    <option value="expired">Terminated Nodes</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-secondary-400 tracking-[3px] mb-4">Asset Value Scope</label>
                  <div className="flex items-center gap-4">
                    <input type="number" placeholder="Min" onChange={(e) => updateFilter('minAmount', e.target.value)} className="w-full px-5 py-3 bg-secondary-50 border border-secondary-100 rounded-2xl outline-none font-bold text-sm" />
                    <span className="text-secondary-200 font-black">—</span>
                    <input type="number" placeholder="Max" onChange={(e) => updateFilter('maxAmount', e.target.value)} className="w-full px-5 py-3 bg-secondary-50 border border-secondary-100 rounded-2xl outline-none font-bold text-sm" />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-4 mt-10">
                <Button variant="ghost" onClick={() => { setActiveFilters({}); setSearchTerm(''); }} className="text-secondary-400 font-black uppercase tracking-widest text-[10px]">Purge Filters</Button>
                <Button onClick={handleSearch} className="bg-primary-900 text-white px-10 rounded-2xl h-14 font-black uppercase tracking-widest text-[10px]">Re-verify Hierarchy</Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Card>
  );
};

// Institutional Data Grid
export const DataTable = ({
  columns,
  data,
  loading = false,
  pagination = null,
  onSort,
  onPageChange,
  onRowClick,
  selectable = false,
  selectedRows = [],
  onSelectionChange
}) => {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const handleSort = (key) => {
    const direction = sortConfig.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc';
    setSortConfig({ key, direction });
    onSort && onSort(key, direction);
  };

  if (loading) return (
    <div className="py-20 flex justify-center bg-white rounded-[3rem] border border-secondary-100 shadow-premium">
      <LoadingSpinner message="Scanning Registry Database..." />
    </div>
  );

  return (
    <div className="bg-white rounded-[3.5rem] shadow-premium border border-secondary-100 overflow-hidden text-secondary-900">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-secondary-50/50 border-b border-secondary-100">
            <tr>
              {selectable && <th className="py-8 px-10"><input type="checkbox" className="rounded-lg border-secondary-300 text-primary-900 focus:ring-primary-900" /></th>}
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="py-8 px-10 text-[10px] font-black uppercase tracking-[3px] text-secondary-400 cursor-pointer hover:text-primary-900 group"
                  onClick={() => column.sortable !== false && handleSort(column.key)}
                >
                  <div className="flex items-center gap-2">
                    {column.label}
                    {column.sortable !== false && (
                      <div className="flex flex-col">
                        <ChevronUpIcon className={clsx("h-3 w-3", sortConfig.key === column.key && sortConfig.direction === 'asc' ? 'text-accent-600 font-black' : 'text-secondary-100')} />
                        <ChevronDownIcon className={clsx("h-3 w-3 -mt-1", sortConfig.key === column.key && sortConfig.direction === 'desc' ? 'text-accent-600 font-black' : 'text-secondary-100')} />
                      </div>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-secondary-50 font-display">
            {data.map((row, index) => (
              <tr
                key={row.id || index}
                className={clsx("hover:bg-secondary-50/30 transition-all duration-300 group", onRowClick && 'cursor-pointer')}
                onClick={() => onRowClick && onRowClick(row)}
              >
                {selectable && <td className="py-8 px-10"><input type="checkbox" checked={selectedRows.includes(row.id)} className="rounded-lg" /></td>}
                {columns.map((column) => (
                  <td key={column.key} className="py-8 px-10 text-sm font-black text-primary-900 leading-none">
                    {column.render ? column.render(row[column.key], row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination && (
        <div className="bg-secondary-50/30 px-10 py-8 border-t border-secondary-100 flex items-center justify-between">
          <p className="text-[10px] font-black uppercase tracking-[2px] text-secondary-400">
            Node {pagination.page} / {pagination.totalPages} <span className="text-secondary-200 mx-2">|</span> Total {pagination.total} Records
          </p>
          <div className="flex gap-4">
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page === 1}
              onClick={() => onPageChange && onPageChange(pagination.page - 1)}
              className="rounded-xl border-secondary-200 h-10 px-6 font-black uppercase tracking-widest text-[10px]"
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page === pagination.totalPages}
              onClick={() => onPageChange && onPageChange(pagination.page + 1)}
              className="rounded-xl border-secondary-200 h-10 px-6 font-black uppercase tracking-widest text-[10px]"
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

const ArrowTrendingDownIcon = ({ className }) => <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" /></svg>;
const SearchIcon = MagnifyingGlassIcon;
const FilterIcon = FunnelIcon;

export default CustomerDashboard;
