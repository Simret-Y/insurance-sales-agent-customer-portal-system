import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ChartBarIcon,
  UsersIcon,
  DocumentCheckIcon,
  CurrencyDollarIcon,
  ExclamationTriangleIcon,
  ShieldCheckIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ArrowPathIcon,
  BellAlertIcon,
  Cog6ToothIcon,
  UserGroupIcon,
  BuildingOfficeIcon,
  ChartPieIcon,
  CalendarDaysIcon,
  DevicePhoneMobileIcon,
  ClipboardDocumentCheckIcon,
  BanknotesIcon,
  SparklesIcon,
  Squares2X2Icon
} from "@heroicons/react/24/outline";

import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

import api from "../../services/api";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import { DashboardAnalytics, AdvancedSearch, DataTable, KPICard } from "./CustomerDashboard";
import FinancialManager from "../../components/dashboard/admin/FinancialManager";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import { toast } from "react-toastify";
import moment from "moment";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState({
    metrics: {},
    charts: {},
    alerts: [],
    recentActivity: [],
    systemHealth: {}
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [timeRange, setTimeRange] = useState('30d');
  const [searchFilters, setSearchFilters] = useState({});
  const [selectedItems, setSelectedItems] = useState([]);

  // Dashboard tabs
  const tabs = [
    { id: 'overview', name: 'Overview', icon: ChartBarIcon },
    { id: 'analytics', name: 'Analytics', icon: ChartPieIcon },
    { id: 'users', name: 'Users', icon: UsersIcon },
    { id: 'policies', name: 'Policies', icon: DocumentCheckIcon },
    { id: 'claims', name: 'Claims', icon: ExclamationTriangleIcon },
    { id: 'reports', name: 'Reports', icon: ChartBarIcon },
    { id: 'finance', name: 'Finance', icon: BanknotesIcon },
    { id: 'system', name: 'System', icon: Cog6ToothIcon }
  ];

  useEffect(() => {
    fetchDashboardData();
  }, [timeRange]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [overviewRes, analyticsRes, systemRes] = await Promise.all([
        api.get("/admin/dashboard/overview"),
        api.get(`/analytics/dashboard?period=${timeRange}`),
        api.get("/admin/system/health")
      ]);

      setDashboardData({
        metrics: { ...(overviewRes.data.metrics || {}), ...(analyticsRes.data.metrics || {}) },
        charts: { ...(overviewRes.data.charts || {}), ...(analyticsRes.data.charts || {}) },
        recentClaims: overviewRes.data.recentClaims || [],
        recentPolicies: overviewRes.data.recentPolicies || [],
        alerts: overviewRes.data.alerts || [],
        recentActivity: overviewRes.data.recentActivity || [],
        systemHealth: systemRes.data || {}
      });
    } catch (error) {
      console.error("Failed to fetch dashboard data", error);
      toast.error("Unable to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleBulkAction = async (action) => {
    if (selectedItems.length === 0) {
      toast.warning("Please select items to perform this action");
      return;
    }

    try {
      const endpoint = getBulkActionEndpoint(action);
      await api.post(endpoint, { ids: selectedItems });

      toast.success(`${action} completed for ${selectedItems.length} items`);
      setSelectedItems([]);
      fetchDashboardData(); // Refresh data
    } catch (error) {
      toast.error(`Failed to ${action} selected items`);
    }
  };

  const getBulkActionEndpoint = (action) => {
    const endpoints = {
      activate: '/admin/users/bulk-activate',
      deactivate: '/admin/users/bulk-deactivate',
      approve: '/admin/policies/bulk-approve',
      reject: '/admin/policies/bulk-reject',
      delete: '/admin/items/bulk-delete'
    };
    return endpoints[action];
  };

  const handleTabSearch = (searchData) => {
    if (searchData.query !== undefined || searchData.filters !== undefined) {
      setSearchFilters({
        q: searchData.query,
        ...(searchData.filters || {})
      });
    } else {
      setSearchFilters(searchData);
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab data={dashboardData} onRefresh={fetchDashboardData} setActiveTab={setActiveTab} />;
      case 'analytics':
        return <AnalyticsTab data={dashboardData} timeRange={timeRange} onTimeRangeChange={setTimeRange} />;
      case 'users':
        return <UsersTab searchFilters={searchFilters} onSearch={handleTabSearch} handleBulkAction={handleBulkAction} />;
      case 'policies':
        return <PoliciesTab searchFilters={searchFilters} onSearch={handleTabSearch} handleBulkAction={handleBulkAction} />;
      case 'claims':
        return <ClaimsTab searchFilters={searchFilters} onSearch={handleTabSearch} />;
      case 'reports':
        return <ReportsTab />;
      case 'system':
        return <SystemTab systemHealth={dashboardData.systemHealth} />;
      case 'finance':
        return <FinancialReportingTab />;
      default:
        return <OverviewTab data={dashboardData} onRefresh={fetchDashboardData} />;
    }
  };

  if (loading && Object.keys(dashboardData.metrics).length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-20 bg-white/50 dark:bg-secondary-900/50 backdrop-blur-xl rounded-[3rem] border border-secondary-100 dark:border-secondary-800 shadow-premium">
        <div className="relative mb-10">
          <div className="animate-spin rounded-full h-24 w-24 border-t-2 border-b-2 border-accent-500"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Squares2X2Icon className="h-8 w-8 text-accent-500 animate-pulse" />
          </div>
        </div>
        <p className="text-secondary-500 dark:text-secondary-400 font-black uppercase tracking-[4px] text-xs animate-pulse">Accessing Enterprise Command Center...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 font-sans pb-20 animate-fade-in text-secondary-900 dark:text-white transition-colors duration-500">
      {/* Premium Admin Header */}
      <div className="relative overflow-hidden bg-primary-950 text-white p-10 md:p-14 rounded-[2.5rem] shadow-premium">
        {/* Background Accents */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-accent-500/10 blur-[120px] rounded-full -mr-32 -mt-32 pointer-events-none animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-1/3 h-1/2 bg-white/5 blur-[80px] rounded-full -ml-16 -mb-16 pointer-events-none"></div>

        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-accent-600 rounded-lg shadow-lg">
                <ShieldCheckIcon className="h-5 w-5 text-white" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-[4px] text-accent-400">Restricted Authority Access</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-display font-black tracking-tight leading-tight">
              Command <span className="text-accent-400">Center</span>
            </h1>
            <p className="text-primary-100/80 mt-4 text-lg font-medium max-w-xl leading-relaxed">
              Enterprise-grade oversight and comprehensive control over the <span className="text-white font-black">TSEHAY Insurance</span> ecosystem.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
            <div className="bg-white/10 dark:bg-black/20 backdrop-blur-md rounded-2xl p-1.5 flex border border-white/10 shadow-inner">
              {['7d', '30d', '90d', '1y'].map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={clsx(
                    "px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                    timeRange === range
                      ? "bg-accent-600 text-white shadow-[0_0_15px_rgba(245,158,11,0.4)]"
                      : "text-white/60 hover:text-white hover:bg-white/5"
                  )}
                >
                  {range}
                </button>
              ))}
            </div>
            <button
              onClick={fetchDashboardData}
              className="flex items-center justify-center bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border border-white/20 rounded-2xl px-6 py-4 font-black uppercase tracking-widest text-[10px] transition-all hover:shadow-neon"
            >
              <ArrowPathIcon className={clsx("h-5 w-5 mr-3", loading && "animate-spin")} />
              Sync Data
            </button>
          </div>
        </div>
      </div>

      {/* Critical System Alerts */}
      {dashboardData.alerts.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-black uppercase tracking-[3px] text-secondary-400 flex items-center gap-2 px-2">
            <BellAlertIcon className="h-4 w-4" />
            Active Incident Alerts
          </h2>
          <div className="space-y-3">
            {dashboardData.alerts.map((alert, index) => (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                key={index}
                className={clsx(
                  "p-6 rounded-[2rem] border-l-4 shadow-sm backdrop-blur-xl border border-secondary-100",
                  alert.priority === 'critical' ? 'bg-status-error/5 border-status-error' :
                    alert.priority === 'high' ? 'bg-status-warning/5 border-status-warning' :
                      'bg-status-info/5 border-status-info'
                )}
              >
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div className="flex items-center gap-5">
                    <div className={clsx(
                      "p-3 rounded-2xl shadow-lg shadow-black/5",
                      alert.priority === 'critical' ? 'bg-status-error text-white' :
                        alert.priority === 'high' ? 'bg-status-warning text-white' :
                          'bg-status-info text-white'
                    )}>
                      <BellAlertIcon className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-display font-black text-primary-900 tracking-tight text-lg">{alert.title}</h4>
                      <p className="text-secondary-500 font-medium text-sm mt-0.5">{alert.message}</p>
                    </div>
                  </div>
                  <div className="flex gap-3 w-full md:w-auto">
                    {alert.actions?.map((action, actionIndex) => (
                      <Button
                        key={actionIndex}
                        className={clsx(
                          "flex-1 md:flex-none rounded-xl font-black uppercase tracking-widest text-[10px]",
                          action.primary ? "bg-primary-900 text-white" : "bg-white text-primary-900 border border-secondary-200"
                        )}
                        onClick={() => navigate(action.link)}
                      >
                        {action.label}
                      </Button>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Enterprise Navigation Tabs */}
      <div className="flex items-center justify-start gap-2 p-2 bg-secondary-100 rounded-[2rem] border border-secondary-200 shadow-inner overflow-x-auto no-scrollbar w-full">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={clsx(
                "flex items-center justify-between gap-2.5 px-5 py-3.5 rounded-2xl text-[12px] font-black uppercase tracking-widest transition-all duration-300 relative group whitespace-nowrap flex-shrink-0",
                activeTab === tab.id
                  ? "bg-white text-primary-900 shadow-premium border border-secondary-200"
                  : "text-secondary-500 hover:text-primary-800 hover:bg-white/50"
              )}
            >
              <Icon className={clsx("h-5 w-5 flex-shrink-0", activeTab === tab.id ? "text-accent-600" : "text-secondary-400 group-hover:text-primary-900")} />
              <span className="text-center">{tab.name}</span>
              <div className="w-5 flex-shrink-0 opacity-0 pointer-events-none" aria-hidden="true" />
            </button>
          );
        })}
      </div>

      {/* Premium Tab Content Area */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="mt-4"
      >
        {renderTabContent()}
      </motion.div>
    </div>
  );
};

// Overview Tab Component - Premium Enterprise Design
const OverviewTab = ({ data, onRefresh, setActiveTab }) => {
  const navigate = useNavigate();
  const { metrics, recentClaims, recentPolicies, charts } = data;

  return (
    <div className="space-y-10">
      {/* Key Metrics Grid - Professional Style */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="group bg-white p-7 rounded-[2rem] shadow-premium hover:shadow-premium-hover transition-all duration-300 border border-secondary-100">
          <div className="flex items-center justify-between mb-6">
            <div className="p-3 bg-status-success/10 rounded-2xl group-hover:bg-status-success group-hover:text-white transition-colors duration-300">
              <CurrencyDollarIcon className="h-6 w-6 text-status-success group-hover:text-white" />
            </div>
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-status-success/10 text-status-success text-[10px] font-black uppercase tracking-wider">
              <ArrowTrendingUpIcon className="h-3 w-3" />
              {metrics?.revenueChange || '0%'}
            </div>
          </div>
          <div className="text-4xl font-display font-black text-secondary-900 leading-none">
            {metrics?.totalRevenue ? `ETB ${Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short', maximumFractionDigits: 1 }).format(metrics.totalRevenue)}` : 'ETB 0'}
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-secondary-400 mt-4 leading-none">Total Aggregate Revenue</p>
        </div>

        <div className="group bg-white p-7 rounded-[2rem] shadow-premium hover:shadow-premium-hover transition-all duration-300 border border-secondary-100">
          <div className="flex items-center justify-between mb-6">
            <div className="p-3 bg-primary-50 rounded-2xl group-hover:bg-primary-900 group-hover:text-white transition-colors duration-300">
              <ShieldCheckIcon className="h-6 w-6 text-primary-600 group-hover:text-white" />
            </div>
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-primary-50 text-primary-600 text-[10px] font-black uppercase tracking-wider">
              {metrics?.policiesChange || '0%'}
            </div>
          </div>
          <div className="text-4xl font-display font-black text-secondary-900 leading-none">
            {metrics?.activePolicies ? Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short', maximumFractionDigits: 1 }).format(metrics.activePolicies) : '0'}
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-secondary-400 mt-4 leading-none">Active Underwritten Policies</p>
        </div>

        <div className="group bg-white p-7 rounded-[2rem] shadow-premium hover:shadow-premium-hover transition-all duration-300 border border-secondary-100">
          <div className="flex items-center justify-between mb-6">
            <div className="p-3 bg-status-warning/10 rounded-2xl group-hover:bg-status-warning group-hover:text-white transition-colors duration-300">
              <ExclamationTriangleIcon className="h-6 w-6 text-status-warning group-hover:text-white" />
            </div>
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-status-warning/10 text-status-warning text-[10px] font-black uppercase tracking-wider">
              {metrics?.claimsChange || '0%'}
            </div>
          </div>
          <div className="text-4xl font-display font-black text-secondary-900 leading-none">
            {metrics?.pendingClaims ? Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short', maximumFractionDigits: 1 }).format(metrics.pendingClaims) : '0'}
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-secondary-400 mt-4 leading-none">Claims Awaiting Verification</p>
        </div>

        <div className="group bg-white p-7 rounded-[2rem] shadow-premium hover:shadow-premium-hover transition-all duration-300 border border-secondary-100">
          <div className="flex items-center justify-between mb-6">
            <div className={clsx(
              "p-3 rounded-2xl transition-colors duration-300",
              data.systemHealth?.status === 'healthy' ? "bg-status-success/10 group-hover:bg-status-success" : "bg-status-error/10 group-hover:bg-status-error"
            )}>
              <ShieldCheckIcon className={clsx(
                "h-6 w-6 group-hover:text-white",
                data.systemHealth?.status === 'healthy' ? "text-status-success" : "text-status-error"
              )} />
            </div>
            <span className={clsx(
              "text-[10px] font-black uppercase tracking-widest",
              data.systemHealth?.status === 'healthy' ? "text-status-success" : "text-status-error"
            )}>
              System Resilience
            </span>
          </div>
          <div className="text-4xl font-display font-black text-secondary-900 leading-none">
            {data.systemHealth?.status === 'healthy' ? 'OPTIMAL' : 'DEGRADED'}
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-secondary-400 mt-4 leading-none">Core Infrastructure Status</p>
        </div>
      </div>

      {/* Quick Access Control Panel */}
      <div className="relative overflow-hidden bg-primary-700 p-10 md:p-14 rounded-[3rem] shadow-premium">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-accent-500/10 blur-[120px] rounded-full -mr-32 -mt-32 pointer-events-none"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-10">
            <div className="p-3 bg-accent-500 rounded-2xl">
              <Cog6ToothIcon className="h-7 w-7 text-primary-900" />
            </div>
            <div>
              <h3 className="text-2xl font-display font-black text-white tracking-tight leading-none">Management Shortcuts</h3>
              <p className="text-primary-100/40 text-[10px] font-black uppercase tracking-[2px] mt-2">Executive Access Tier</p>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Underwrite Policy', icon: PlusIcon, color: 'bg-accent-600', link: '/dashboard/policies/new' },
              { label: 'Directory Control', icon: UserGroupIcon, color: 'bg-white/10', action: () => setActiveTab('users') },
              { label: 'Deep Analytics', icon: ChartPieIcon, color: 'bg-white/10', action: () => setActiveTab('analytics') },
              { label: 'Core Infrastructure', icon: Cog6ToothIcon, color: 'bg-white/10', action: () => setActiveTab('system') },
            ].map((action, idx) => (
              <motion.button
                whileHover={{ y: -5 }}
                key={idx}
                onClick={action.link ? () => navigate(action.link) : action.action}
                className={clsx(
                  "p-8 rounded-[2rem] flex flex-col items-center justify-center gap-4 transition-all border border-white/5 group relative overflow-hidden",
                  action.color
                )}
              >
                <div className="p-4 bg-white/10 rounded-2xl group-hover:scale-110 group-hover:bg-white group-hover:text-primary-700 transition-all">
                  <action.icon className="h-8 w-8 text-white group-hover:text-primary-700" />
                </div>
                <span className="text-[11px] font-black uppercase tracking-[2px] text-white text-center leading-tight">
                  {action.label}
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-6">
          <div className="flex justify-between items-end px-2">
            <div>
              <h3 className="text-2xl font-display font-black text-primary-900 leading-none">Portfolio Distribution</h3>
              <p className="text-secondary-400 font-bold text-xs uppercase tracking-widest mt-2">Line of Business Analytics</p>
            </div>
          </div>
          <div className="bg-white p-10 rounded-[2.5rem] shadow-premium border border-secondary-100">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts?.policyDistribution || []}
                    innerRadius={70}
                    outerRadius={95}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                  >
                    {(charts?.policyDistribution || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={['#00a2c7', '#fdc010', '#0088aa', '#bd8109', '#004b5f'][index % 5]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#102A43', border: 'none', borderRadius: '16px', color: '#fff', fontSize: '12px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-8 px-4">
              {(charts?.policyDistribution || []).map((entry, index) => (
                <div key={index} className="flex items-center gap-3 p-3 rounded-2xl bg-secondary-50 border border-secondary-100/50">
                  <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: ['#00a2c7', '#fdc010', '#0088aa', '#bd8109', '#004b5f'][index % 5] }}></div>
                  <div className="flex-1">
                    <p className="text-[10px] font-black text-secondary-400 uppercase tracking-widest leading-none mb-1">{entry.name}</p>
                    <p className="text-sm font-black text-primary-900 leading-none">{entry.value} Items</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Claims Registry */}
        <div className="space-y-6">
          <div className="flex justify-between items-end px-2">
            <div>
              <h3 className="text-2xl font-display font-black text-primary-900 leading-none">Claims Registry</h3>
              <p className="text-secondary-400 font-bold text-xs uppercase tracking-widest mt-2">Live Claims Feed</p>
            </div>
            <button onClick={() => setActiveTab('claims')} className="text-[11px] font-black text-accent-600 uppercase tracking-widest hover:text-accent-700 transition-colors">
              Full Registry
            </button>
          </div>
          <div className="bg-white p-8 rounded-[2.5rem] shadow-premium border border-secondary-100 space-y-4">
            {(recentClaims && recentClaims.length > 0) ? recentClaims.map((claim, idx) => (
              <motion.div
                whileHover={{ x: 5 }}
                key={claim.id}
                className="flex items-center justify-between p-5 bg-secondary-50/50 rounded-3xl border border-secondary-100 hover:bg-white hover:shadow-premium-hover transition-all duration-300"
              >
                <div className="flex items-center gap-5">
                  <div className="h-12 w-12 bg-white rounded-2xl shadow-sm flex items-center justify-center font-black text-sm text-primary-900 border border-secondary-100">
                    {claim.type[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="text-base font-black text-primary-900 leading-tight">Ref: {claim.id}</p>
                    <p className="text-[10px] text-secondary-400 uppercase font-black tracking-[1px] mt-1">{claim.type} Coverage</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-display font-black text-primary-900 leading-none">ETB {claim.amount?.toLocaleString()}</p>
                  <span className={clsx(
                    "inline-block mt-2 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest leading-none",
                    claim.status === 'approved' ? 'bg-status-success/10 text-status-success' :
                      claim.status === 'rejected' ? 'bg-status-error/10 text-status-error' :
                        'bg-status-warning/10 text-status-warning'
                  )}>
                    {claim.status}
                  </span>
                </div>
              </motion.div>
            )) : (
              <div className="flex flex-col items-center justify-center py-20 bg-secondary-50/30 rounded-3xl border-2 border-dashed border-secondary-200">
                <ExclamationTriangleIcon className="h-12 w-12 text-secondary-200 mb-4" />
                <p className="text-secondary-400 font-black uppercase tracking-widest text-xs">No Recent Claims Activity</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Enterprise Audit Feed */}
      <div className="space-y-6">
        <h3 className="text-2xl font-display font-black text-primary-900 px-2 tracking-tight leading-none flex items-center gap-3">
          <ClockIcon className="h-7 w-7 text-secondary-300" />
          Enterprise Audit Feed
        </h3>
        <div className="grid grid-cols-1 gap-4">
          {data.recentActivity?.map((activity, index) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              key={index}
              className="flex items-start gap-6 p-6 bg-white border border-secondary-100 rounded-[2.5rem] group hover:shadow-premium transition-all duration-300 relative overflow-hidden"
            >
              <div className={clsx(
                "p-4 rounded-2xl shadow-lg transition-transform group-hover:scale-110 duration-300",
                activity.type === 'policy_created' ? 'bg-status-success/10 text-status-success' :
                  activity.type === 'user_registered' ? 'bg-status-info/10 text-status-info' :
                    activity.type === 'claim_submitted' ? 'bg-status-warning/10 text-status-warning' :
                      'bg-secondary-100 text-secondary-600'
              )}>
                {activity.type === 'policy_created' && <ShieldCheckIcon className="h-6 w-6" />}
                {activity.type === 'user_registered' && <UserGroupIcon className="h-6 w-6" />}
                {activity.type === 'claim_submitted' && <ClipboardDocumentCheckIcon className="h-6 w-6" />}
                {activity.type === 'payment_processed' && <CurrencyDollarIcon className="h-6 w-6" />}
              </div>
              <div className="flex-1 pt-1">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <p className="text-lg font-bold text-primary-900 leading-tight tracking-tight">{activity.description}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <p className="text-[10px] font-black text-secondary-400 uppercase tracking-widest">{moment(activity.timestamp).fromNow()}</p>
                      <span className="w-1 h-1 rounded-full bg-secondary-200"></span>
                      <p className="text-[10px] font-black text-accent-600 uppercase tracking-widest hover:underline cursor-pointer">Audit Record</p>
                    </div>
                  </div>
                  {activity.amount && (
                    <div className="bg-primary-900 text-accent-400 px-5 py-2 rounded-2xl border border-white/5 font-display font-black text-sm">
                      ETB {activity.amount.toLocaleString()}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )) || <div className="text-center py-20 bg-white rounded-[2.5rem] border border-secondary-100 text-secondary-400 font-black uppercase tracking-widest text-sm">Operational Feed Vacant</div>}
        </div>
      </div>
    </div>
  );
};

// Enhanced Analytics Tab Component
const AnalyticsTab = ({ data, timeRange, onTimeRangeChange }) => {
  const { charts } = data;

  return (
    <div className="space-y-6">
      <DashboardAnalytics data={data} timeRange={timeRange} />

      {/* Advanced Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Risk Analysis</h3>
          <div className="space-y-4">
            {(charts?.riskAnalysis || []).map((item, idx) => (
              <div key={idx} className="flex justify-between items-center">
                <span className="text-sm text-gray-600 capitalize">{item.name} Risk</span>
                <span className={`font-bold ${item.name === 'high' ? 'text-red-600' :
                  item.name === 'medium' ? 'text-orange-600' :
                    'text-green-600'
                  }`}>{item.value}</span>
              </div>
            ))}
            {(charts?.riskAnalysis?.length === 0) && <p className="text-gray-400 italic text-sm">No risk data available</p>}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Geographic Distribution</h3>
          <div className="space-y-4">
            {(charts?.geoDistribution || []).map((item, idx) => (
              <div key={idx} className="flex justify-between items-center">
                <span className="text-sm text-gray-600">{item.name}</span>
                <span className="font-bold">{item.value}</span>
              </div>
            ))}
            {(charts?.geoDistribution?.length === 0) && <p className="text-gray-400 italic text-sm">No location data found</p>}
          </div>
        </Card>
      </div>
    </div>
  );
};

// Recent Policies List Component for Overview
const RecentPoliciesList = () => {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecentPolicies = async () => {
      try {
        const response = await api.get('/policies', { params: { limit: 5 } });
        setPolicies(response.data.policies || []);
      } catch (error) {
        console.error('Failed to fetch recent policies:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchRecentPolicies();
  }, []);

  if (loading) {
    return <div className="text-center py-4 text-gray-500">Loading policies...</div>;
  }

  if (policies.length === 0) {
    return <div className="text-center py-4 text-gray-500">No policies found</div>;
  }

  return (
    <div className="space-y-3">
      {policies.map(policy => (
        <div key={policy._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer" onClick={() => navigate(`/dashboard/policies/${policy._id}`)}>
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 bg-white rounded shadow-sm flex items-center justify-center font-bold text-xs text-primary-600">
              {policy.lineOfBusiness?.[0]?.toUpperCase() || 'P'}
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">{policy.policyNumber}</p>
              <p className="text-[10px] text-gray-400 uppercase font-black">{policy.productName || policy.lineOfBusiness}</p>
            </div>
          </div>
          <div className="text-right">
            <span className={`px-2 py-0.5 rounded text-xs font-bold ${policy.status === 'active' ? 'bg-green-100 text-green-800' :
              policy.status === 'pending_payment' ? 'bg-yellow-100 text-yellow-800' :
                'bg-gray-100 text-gray-800'
              }`}>
              {policy.status?.replace('_', ' ')}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

// Users Tab Component
const UsersTab = ({ searchFilters, onSearch, handleBulkAction }) => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState(null);
  const [selectedUsers, setSelectedUsers] = useState([]);

  useEffect(() => {
    fetchUsers();
  }, [searchFilters]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/users/search', {
        params: { ...searchFilters, page: searchFilters.page || 1, limit: 20 }
      });
      setUsers(response.data.users || []);
      setPagination(response.data.pagination);
    } catch (error) {
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const userColumns = [
    {
      key: 'fullName',
      label: 'Identity',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-2xl bg-primary-100 text-primary-900 flex items-center justify-center font-black text-xs shadow-sm shadow-primary-900/5 uppercase">
            {value?.split(' ').map(n => n[0]).join('') || '?'}
          </div>
          <div>
            <p className="font-bold text-primary-900 leading-tight">{value}</p>
            <p className="text-[10px] text-secondary-400 font-black uppercase tracking-widest mt-0.5">ID: {row._id.slice(-8)}</p>
          </div>
        </div>
      )
    },
    { key: 'email', label: 'Email Address', sortable: true },
    {
      key: 'role',
      label: 'Privilege Level',
      sortable: true,
      render: (value) => {
        const roleColors = {
          admin: 'bg-primary-100 text-primary-700 border-primary-200',
          finance_manager: 'bg-accent-100 text-accent-700 border-accent-200',
          underwriter: 'bg-primary-50 text-primary-600 border-primary-100',
          claim_officer: 'bg-accent-50 text-accent-600 border-accent-100',
          agent: 'bg-primary-200 text-primary-800 border-primary-300',
          customer: 'bg-secondary-100 text-secondary-700 border-secondary-200'
        };
        const colorClass = roleColors[value] || 'bg-secondary-100 text-secondary-700 border-secondary-200';
        return (
          <span className={clsx("px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest border", colorClass)}>
            {value?.replace('_', ' ')}
          </span>
        );
      }
    },
    {
      key: 'isActive', label: 'Access Status', sortable: true,
      render: (value) => (
        <span className={clsx(
          "px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest border",
          value ? 'bg-status-success/10 text-status-success border-status-success/20' : 'bg-status-error/10 text-status-error border-status-error/20'
        )}>
          {value ? 'Authorized' : 'Suspended'}
        </span>
      )
    },
    {
      key: 'createdAt', label: 'Registry Date', sortable: true,
      render: (value) => <span className="text-secondary-500 font-medium text-xs">{moment(value).format('MMM D, YYYY')}</span>
    },
    {
      key: 'actions', label: 'Management',
      render: (value, row) => (
        <div className="flex gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/users/${row._id}`); }}
            className="p-2.5 rounded-xl bg-white border border-secondary-200 text-secondary-600 hover:text-primary-900 hover:bg-secondary-50 transition-all shadow-sm"
          >
            <EyeIcon className="h-4.5 w-4.5" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/users/${row._id}/edit`); }}
            className="p-2.5 rounded-xl bg-white border border-secondary-200 text-secondary-600 hover:text-primary-900 hover:bg-secondary-50 transition-all shadow-sm"
          >
            <PencilIcon className="h-4.5 w-4.5" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex-1 w-full max-w-2xl">
          <AdvancedSearch
            className="w-full bg-white p-6 rounded-[1.5rem] shadow-premium border border-secondary-100"
            onSearch={onSearch}
            filters={searchFilters}
            placeholder="Query directory by identity, email, or registry ID..."
          />
        </div>
        <Button
          onClick={() => navigate('/dashboard/users/new')}
          className="bg-primary-900 text-white rounded-[1.25rem] px-8 py-4 shadow-xl shadow-primary-900/10 transition-transform active:scale-95 whitespace-nowrap"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Onboard Identity
        </Button>
      </div>

      {selectedUsers.length > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-primary-900 text-white p-6 rounded-[2rem] shadow-premium flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 bg-white/10 rounded-2xl flex items-center justify-center font-black text-lg">
              {selectedUsers.length}
            </div>
            <div>
              <p className="font-display font-black tracking-tight text-lg">Batch Identities Selected</p>
              <p className="text-white/40 text-[10px] font-black uppercase tracking-[2px] mt-0.5">Administrative Control Tier</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => handleBulkAction('activate')}
              className="px-6 py-2.5 bg-accent-600 text-white border border-accent-400/50 rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-accent-700 transition-colors"
            >
              Batch Authorize
            </button>
            <button
              onClick={() => handleBulkAction('deactivate')}
              className="px-6 py-2.5 bg-white/5 border border-white/20 text-white rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-white/10 transition-colors"
            >
              Batch Suspend
            </button>
          </div>
        </motion.div>
      )}

      <div className="bg-white rounded-[2.5rem] shadow-premium border border-secondary-100 overflow-hidden px-4 py-2">
        <DataTable
          columns={userColumns}
          data={users}
          loading={loading}
          pagination={pagination}
          selectable={true}
          selectedRows={selectedUsers}
          onSelectionChange={setSelectedUsers}
          onRowClick={(row) => navigate(`/dashboard/users/${row._id}`)}
          onPageChange={(page) => onSearch({ ...searchFilters, page })}
          premium={true}
        />
      </div>
    </div>
  );
};

// Policies Tab Component
const PoliciesTab = ({ searchFilters, onSearch, handleBulkAction }) => {
  const navigate = useNavigate();
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState(null);
  const [selectedPolicies, setSelectedPolicies] = useState([]);

  useEffect(() => {
    fetchPolicies();
  }, [searchFilters]);

  const fetchPolicies = async () => {
    try {
      setLoading(true);
      const response = await api.get('/policies/search', { params: searchFilters });
      setPolicies(response.data.data || []);
      setPagination(response.data.pagination);
    } catch (error) {
      toast.error('Failed to fetch policies');
    } finally {
      setLoading(false);
    }
  };

  const policyColumns = [
    {
      key: 'policyNumber',
      label: 'Security Instrument',
      sortable: true,
      render: (value) => (
        <span className="font-black text-primary-900 tracking-tight">{value}</span>
      )
    },
    {
      key: 'productName',
      label: 'Coverage Artifact',
      sortable: true,
      render: (value) => (
        <span className="px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest bg-secondary-50 text-secondary-600 border border-secondary-100">
          {value}
        </span>
      )
    },
    {
      key: 'status', label: 'Underwriting Status', sortable: true,
      render: (value) => (
        <span className={clsx(
          "px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest border",
          value === 'active' ? 'bg-status-success/10 text-status-success border-status-success/20' :
            (value === 'pending_payment' || value === 'pending' || value === 'under_review') ? 'bg-status-warning/10 text-status-warning border-status-warning/20' :
              value === 'expired' ? 'bg-secondary-100 text-secondary-500 border-secondary-200' :
                'bg-status-error/10 text-status-error border-status-error/20'
        )}>
          {value?.replace('_', ' ')}
        </span>
      )
    },
    {
      key: 'sumInsured', label: 'Aggregated Exposure',
      render: (value) => <span className="font-bold text-primary-900">Birr {value?.toLocaleString() || 0}</span>
    },
    {
      key: 'premiumBreakdown.totalPayable', label: 'Premium Valuation',
      render: (value, row) => <span className="font-bold text-secondary-700">Birr {row.premiumBreakdown?.totalPayable?.toLocaleString() || 0}</span>
    },
    {
      key: 'customerId', label: 'Principal Holder',
      render: (value) => <span className="text-secondary-500 font-medium">{value?.fullName || 'Anonymous Entity'}</span>
    },
    {
      key: 'actions', label: 'Control',
      render: (value, row) => (
        <div className="flex gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/policies/${row._id}`); }}
            className="p-2.5 rounded-xl bg-white border border-secondary-200 text-secondary-600 hover:text-primary-900 hover:bg-secondary-50 transition-all shadow-sm"
          >
            <EyeIcon className="h-4.5 w-4.5" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/policies/${row._id}/edit`); }}
            className="p-2.5 rounded-xl bg-white border border-secondary-200 text-secondary-600 hover:text-primary-900 hover:bg-secondary-50 transition-all shadow-sm"
          >
            <PencilIcon className="h-4.5 w-4.5" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-8">
      <div className="flex-1 w-full max-w-4xl">
        <AdvancedSearch
          className="w-full bg-white p-6 rounded-[1.5rem] shadow-premium border border-secondary-100"
          onSearch={onSearch}
          filters={searchFilters}
          placeholder="Query instruments by number, holder, or coverage artifact..."
        />
      </div>

      {selectedPolicies.length > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-primary-900 text-white p-6 rounded-[2rem] shadow-premium flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 bg-white/10 rounded-2xl flex items-center justify-center font-black text-lg">
              {selectedPolicies.length}
            </div>
            <div>
              <p className="font-display font-black tracking-tight text-lg">Batch Policy Actions</p>
              <p className="text-white/40 text-[10px] font-black uppercase tracking-[2px] mt-0.5">Underwriting Protocol Tier</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => handleBulkAction('approve')}
              className="px-6 py-2.5 bg-accent-600 text-white border border-accent-400/50 rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-accent-700 transition-colors"
            >
              Batch Validate
            </button>
            <button
              onClick={() => handleBulkAction('reject')}
              className="px-6 py-2.5 bg-white/5 border border-white/20 text-white rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-white/10 transition-colors"
            >
              Batch Invalidate
            </button>
          </div>
        </motion.div>
      )}

      <div className="bg-white rounded-[2.5rem] shadow-premium border border-secondary-100 overflow-hidden px-4 py-2">
        <DataTable
          columns={policyColumns}
          data={policies}
          loading={loading}
          selectable={true}
          selectedRows={selectedPolicies}
          onSelectionChange={setSelectedPolicies}
          onRowClick={(row) => navigate(`/dashboard/policies/${row._id}`)}
          pagination={pagination}
          onPageChange={(page) => onSearch({ ...searchFilters, page })}
          premium={true}
        />
      </div>
    </div>
  );
};

// Claims Tab Component
const ClaimsTab = ({ searchFilters, onSearch }) => {
  const navigate = useNavigate();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchClaims();
  }, [searchFilters]);

  const fetchClaims = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/claims/search', { params: searchFilters });
      setClaims(response.data.data || []);
      setPagination(response.data.pagination);
    } catch (err) {
      console.error('Failed to fetch claims:', err);
      setError(err.response?.data?.message || 'Failed to connect to claims registry');
      toast.error('Claims registry temporarily unavailable');
    } finally {
      setLoading(false);
    }
  };

  const claimColumns = [
    {
      key: 'claimNumber',
      label: 'Incident ID',
      sortable: true,
      render: (value) => <span className="font-black text-primary-900">{value}</span>
    },
    {
      key: 'policyId', label: 'Security Link',
      render: (val) => <span className="text-secondary-500 font-medium">{val?.policyNumber || 'N/A'}</span>
    },
    {
      key: 'incidentDate', label: 'Occurrence Date', sortable: true,
      render: (val) => <span className="text-secondary-400 font-medium text-xs">{val ? moment(val).format('MMM D, YYYY') : 'Unknown'}</span>
    },
    {
      key: 'status', label: 'Adjudication Status', sortable: true,
      render: (val) => (
        <span className={clsx(
          "px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest border",
          val === 'approved' ? 'bg-status-success/10 text-status-success border-status-success/20' :
            val === 'rejected' ? 'bg-status-error/10 text-status-error border-status-error/20' :
              val === 'pending' ? 'bg-status-warning/10 text-status-warning border-status-warning/20' :
                'bg-secondary-100 text-secondary-500 border-secondary-200'
        )}>
          {val}
        </span>
      )
    },
    {
      key: 'estimatedLoss', label: 'Exposure Valuation',
      render: (_, row) => (
        <div>
          <p className="text-[10px] font-black text-secondary-400 uppercase tracking-widest">{row.typeOfLoss || 'General Incident'}</p>
          <p className="text-sm font-black text-primary-900 mt-0.5">Birr {row.estimatedLoss?.toLocaleString() || '0'}</p>
        </div>
      )
    },
    {
      key: 'customerId', label: 'Reporting Party',
      render: (val) => <span className="text-secondary-600 font-bold">{val?.fullName || 'Anonymous Identity'}</span>
    },
    {
      key: 'actions', label: 'Management',
      render: (_, row) => (
        <div className="flex gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/claims/${row._id}`); }}
            className="px-5 py-2 rounded-xl bg-primary-900 text-white text-[10px] font-black uppercase tracking-widest hover:bg-black transition-colors shadow-lg shadow-primary-900/10"
          >
            Adjudicate
          </button>
        </div>
      )
    }
  ];

  if (error) {
    return (
      <div className="text-center py-24 bg-white rounded-[2.5rem] border border-secondary-100 shadow-premium">
        <ExclamationTriangleIcon className="h-16 w-16 text-status-warning mx-auto mb-6 opacity-20" />
        <p className="text-primary-900 font-display font-black text-xl mb-4">Registry Connection Fragmented</p>
        <p className="text-secondary-500 font-medium mb-8 max-w-md mx-auto">{error}</p>
        <Button onClick={fetchClaims} className="bg-primary-900 text-white rounded-2xl px-8 shadow-xl">Reconnect Registry</Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex-1 w-full max-w-4xl">
        <AdvancedSearch
          className="w-full bg-white p-6 rounded-[1.5rem] shadow-premium border border-secondary-100"
          onSearch={onSearch}
          filters={searchFilters}
          placeholder="Query registry by incident ID, instrument link, or reporting party..."
        />
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-premium border border-secondary-100 overflow-hidden px-4 py-2">
        <DataTable
          columns={claimColumns}
          data={claims}
          loading={loading}
          pagination={pagination}
          onPageChange={(page) => onSearch({ ...searchFilters, page })}
          onRowClick={(row) => navigate(`/dashboard/claims/${row._id}`)}
          premium={true}
        />
      </div>
    </div>
  );
};

// Reports Tab Component
const ReportsTab = () => {
  const [reports, setReports] = useState([]);
  const [generating, setGenerating] = useState({});

  const availableReports = [
    { id: 'policy_summary', name: 'Policy Summary Report', description: 'Comprehensive overview of all policies', icon: DocumentCheckIcon },
    { id: 'claims_report', name: 'Claims Analysis Report', description: 'Detailed claims statistics and trends', icon: ExclamationTriangleIcon },
    { id: 'financial_report', name: 'Financial Performance Report', description: 'Revenue, expenses, and profitability', icon: CurrencyDollarIcon },
    { id: 'agent_performance', name: 'Agent Performance Report', description: 'Sales performance and commission analysis', icon: UserGroupIcon },
    { id: 'customer_analytics', name: 'Customer Analytics Report', description: 'Customer behavior and segmentation', icon: UsersIcon },
    { id: 'risk_assessment', name: 'Risk Assessment Report', description: 'Portfolio risk analysis and recommendations', icon: ShieldCheckIcon }
  ];

  const generateReport = async (reportId, format = 'excel') => {
    try {
      setGenerating(prev => ({ ...prev, [reportId]: true }));

      const response = await api.get(`/reports/generate/${reportId}`, {
        params: { format },
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${reportId}_${moment().format('YYYY-MM-DD')}.${format === 'excel' ? 'xlsx' : 'pdf'}`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      setReports(prev => [{
        id: Date.now(),
        name: availableReports.find(r => r.id === reportId)?.name,
        format,
        generatedAt: new Date(),
        blobUrl: url
      }, ...prev].slice(0, 5));

      toast.success('Report generated successfully');
    } catch (error) {
      console.error("Report generation error:", error);
      toast.error('Failed to generate report');
    } finally {
      setGenerating(prev => ({ ...prev, [reportId]: false }));
    }
  };

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {availableReports.map((report) => (
          <motion.div
            whileHover={{ y: -5 }}
            key={report.id}
            className="group bg-white p-8 rounded-[2.5rem] shadow-premium border border-secondary-100 flex flex-col justify-between"
          >
            <div>
              <div className="p-4 bg-primary-50 rounded-2xl w-fit group-hover:bg-primary-900 group-hover:text-white transition-colors duration-300">
                <report.icon className="h-7 w-7 text-primary-600 group-hover:text-white" />
              </div>
              <h4 className="font-display font-black text-primary-900 mt-6 text-xl tracking-tight">{report.name}</h4>
              <p className="text-secondary-400 font-medium text-sm mt-2 leading-relaxed">{report.description}</p>
            </div>

            <div className="flex gap-3 mt-8">
              <button
                onClick={() => generateReport(report.id, 'excel')}
                disabled={generating[report.id]}
                className="flex-1 px-4 py-3 bg-white border border-secondary-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-primary-900 hover:bg-secondary-50 transition-all disabled:opacity-50"
              >
                {generating[report.id] ? 'Compiling...' : 'Excel Matrix'}
              </button>
              <button
                onClick={() => generateReport(report.id, 'pdf')}
                disabled={generating[report.id]}
                className="flex-1 px-4 py-3 bg-primary-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all shadow-lg shadow-primary-900/10 disabled:opacity-50"
              >
                Adobe PDF
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {reports.length > 0 && (
        <div className="bg-primary-900 p-10 rounded-[3rem] shadow-premium relative overflow-hidden">
          <div className="absolute top-0 right-0 w-1/3 h-full bg-accent-500/5 blur-[80px] rounded-full pointer-events-none"></div>

          <h3 className="text-xl font-display font-black text-white mb-8 flex items-center gap-3 relative z-10">
            <ClockIcon className="h-6 w-6 text-accent-500" />
            Recent Administrative Artifacts
          </h3>

          <div className="space-y-3 relative z-10">
            {reports.map((report) => (
              <div key={report.id} className="flex items-center justify-between p-5 bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 hover:bg-white/10 transition-all">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 bg-white/10 rounded-xl flex items-center justify-center font-black text-[10px] text-white">
                    {report.format.toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-white leading-tight">{report.name}</p>
                    <p className="text-[10px] text-white/40 font-black uppercase tracking-widest mt-1">
                      Finalized {moment(report.generatedAt).fromNow()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = report.blobUrl;
                    link.download = `${report.name.replace(/ /g, '_')}.${report.format === 'excel' ? 'xlsx' : 'pdf'}`;
                    link.click();
                  }}
                  className="px-5 py-2.5 bg-accent-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-accent-700 transition-colors shadow-lg shadow-accent-600/20"
                >
                  Retrieve
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// System Tab Component
const SystemTab = ({ systemHealth }) => {
  const navigate = useNavigate();
  const [systemMetrics, setSystemMetrics] = useState({});
  const [config, setConfig] = useState({
    maintenance_mode: false,
    self_registration: true,
    support_email: "support@tsehayinsurance.com",
    emergency_hotline: "9844"
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSystemData();
  }, []);

  const fetchSystemData = async () => {
    try {
      setLoading(true);
      const [metricsRes, configRes] = await Promise.all([
        api.get('/admin/system/metrics'),
        api.get('/admin/system/config')
      ]);
      setSystemMetrics(metricsRes.data);
      if (configRes.data.success) {
        setConfig(configRes.data.config);
      }
    } catch (error) {
      console.error('Failed to fetch system data');
      toast.error("Failed to load system settings");
    } finally {
      setLoading(false);
    }
  };

  const handleConfigChange = async (key, value) => {
    try {
      const prevValue = config[key];
      // Optimistic update
      setConfig(prev => ({ ...prev, [key]: value }));

      await api.patch('/admin/system/config', { [key]: value });
      toast.success(`${key.replace('_', ' ')} updated successfully`);
    } catch (error) {
      toast.error("Failed to update configuration");
      // Rollback
      fetchSystemData();
    }
  };

  const handleSystemAction = async (action) => {
    try {
      toast.info(`Initiating ${action.replace('-', ' ')}...`);
      const response = await api.post(`/admin/system/actions/${action}`);
      if (response.data.success) {
        toast.success(response.data.message);
        fetchSystemData(); // Refresh metrics if needed
      }
    } catch (error) {
      toast.error(`Action ${action} failed`);
    }
  };

  return (
    <div className="space-y-10">
      {/* System Health */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Infrastructure Status', value: systemHealth.status || 'Active', icon: ShieldCheckIcon, color: systemHealth.status === 'healthy' ? 'text-status-success' : 'text-status-error', bg: systemHealth.status === 'healthy' ? 'bg-status-success/10' : 'bg-status-error/10' },
          { label: 'Operational Uptime', value: systemHealth.uptime || '99.99%', icon: ClockIcon, color: 'text-primary-600', bg: 'bg-primary-50' },
          { label: 'Authenticated Sessions', value: systemMetrics.activeUsers || 0, icon: DevicePhoneMobileIcon, color: 'text-accent-600', bg: 'bg-accent-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-8 rounded-[2.5rem] shadow-premium border border-secondary-100 flex items-center gap-6">
            <div className={clsx("p-4 rounded-2xl", stat.bg, stat.color)}>
              <stat.icon className="h-7 w-7" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[2px] text-secondary-400 leading-none mb-2">{stat.label}</p>
              <p className="text-2xl font-display font-black text-primary-900 leading-none capitalize">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Global Configuration */}
        <div className="bg-white p-10 rounded-[3rem] shadow-premium border border-secondary-100">
          <h3 className="text-xl font-display font-black text-primary-900 mb-8 flex items-center gap-3">
            <Cog6ToothIcon className="h-6 w-6 text-secondary-300" />
            Control Parameters
          </h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between p-5 bg-secondary-50/50 rounded-3xl border border-secondary-100">
              <div>
                <p className="font-bold text-primary-900 text-sm">Enterprise Maintenance</p>
                <p className="text-[10px] text-secondary-400 font-black uppercase tracking-widest mt-0.5">Global access restriction</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.maintenance_mode}
                  onChange={(e) => handleConfigChange('maintenance_mode', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-12 h-6 bg-secondary-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-900"></div>
              </label>
            </div>

            <div className="flex items-center justify-between p-5 bg-secondary-50/50 rounded-3xl border border-secondary-100">
              <div>
                <p className="font-bold text-primary-900 text-sm">Autonomous Registration</p>
                <p className="text-[10px] text-secondary-400 font-black uppercase tracking-widest mt-0.5">Self-onboarding for principals</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.self_registration}
                  onChange={(e) => handleConfigChange('self_registration', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-12 h-6 bg-secondary-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent-600"></div>
              </label>
            </div>

            <div className="space-y-4 pt-4 border-t border-secondary-100">
              <div>
                <label className="text-[10px] font-black text-secondary-400 uppercase tracking-widest mb-2 block px-2">Global Support Channel</label>
                <input
                  type="email"
                  value={config.support_email}
                  onChange={(e) => setConfig(prev => ({ ...prev, support_email: e.target.value }))}
                  className="w-full bg-secondary-50 border border-secondary-200 rounded-2xl px-5 py-3 font-bold text-primary-900 text-sm focus:ring-2 focus:ring-primary-900/10 outline-none transition-all"
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-secondary-400 uppercase tracking-widest mb-2 block px-2">Emergency Response Line</label>
                <input
                  type="text"
                  value={config.emergency_hotline}
                  onChange={(e) => setConfig(prev => ({ ...prev, emergency_hotline: e.target.value }))}
                  className="w-full bg-secondary-50 border border-secondary-200 rounded-2xl px-5 py-3 font-bold text-primary-900 text-sm focus:ring-2 focus:ring-primary-900/10 outline-none transition-all"
                />
              </div>
              <Button
                onClick={() => {
                  handleConfigChange('support_email', config.support_email);
                  handleConfigChange('emergency_hotline', config.emergency_hotline);
                }}
                className="w-full bg-primary-900 text-white rounded-2xl py-4 shadow-xl shadow-primary-900/10 mt-2 font-black uppercase tracking-widest text-[11px]"
              >
                Sync Global Parameters
              </Button>
            </div>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-premium border border-secondary-100">
            <h3 className="text-lg font-display font-black text-primary-900 mb-6 px-1">Infrastructure Load</h3>
            <div className="space-y-5">
              {[
                { label: 'Pool Connectivity', value: (systemMetrics.dbConnections || 0) + ' Links', percent: 45 },
                { label: 'Latency Profile', value: (systemMetrics.avgResponseTime || 0) + 'ms', percent: 65, inverse: true },
                { label: 'Cache Utilization', value: (systemMetrics.cacheHitRate || 0) + '%', percent: systemMetrics.cacheHitRate || 85 },
              ].map((m, i) => (
                <div key={i}>
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-secondary-400">{m.label}</span>
                    <span className="text-sm font-black text-primary-900">{m.value}</span>
                  </div>
                  <div className="h-1.5 bg-secondary-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: m.percent + '%' }}
                      className={clsx("h-full rounded-full", m.inverse && m.percent > 70 ? 'bg-status-error' : 'bg-primary-900')}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-primary-900 p-8 rounded-[2.5rem] shadow-premium text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-1/2 h-full bg-accent-500/10 blur-[60px] rounded-full pointer-events-none"></div>
            <h3 className="text-lg font-display font-black mb-6 relative z-10">Critical Actions</h3>
            <div className="grid grid-cols-2 gap-4 relative z-10">
              {[
                { id: 'clear-cache', label: 'Purge Cache', icon: ArrowPathIcon },
                { id: 'run-diagnostics', label: 'Full Audit', icon: ChartBarIcon },
                { id: 'security-scan', label: 'Fortify Scan', icon: ShieldCheckIcon },
                { id: 'backup', label: 'System Snap', icon: Cog6ToothIcon },
              ].map((act) => (
                <button
                  key={act.id}
                  onClick={() => handleSystemAction(act.id)}
                  className="flex flex-col items-center justify-center gap-3 p-5 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all group"
                >
                  <act.icon className="h-6 w-6 text-accent-500 group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-white/60 group-hover:text-white transition-colors">{act.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Advanced Analytics Components
const AdvancedAnalytics = ({ data, timeRange }) => {
  const [analyticsData, setAnalyticsData] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAdvancedAnalytics();
  }, [timeRange]);

  const fetchAdvancedAnalytics = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/analytics/advanced`, { params: { period: timeRange } });
      setAnalyticsData(response.data);
    } catch (error) {
      console.error('Failed to fetch advanced analytics');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Predictive Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div
          whileHover={{ y: -5 }}
          className="bg-white p-10 rounded-[3rem] shadow-premium border border-secondary-100"
        >
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-primary-50 rounded-2xl">
              <ArrowTrendingUpIcon className="h-6 w-6 text-primary-900" />
            </div>
            <h3 className="text-2xl font-display font-black text-primary-900 tracking-tight">Revenue Projection</h3>
          </div>
          <div className="space-y-6">
            <div className="flex justify-between items-center p-5 bg-secondary-50/50 rounded-2xl border border-secondary-100">
              <span className="text-[11px] font-black text-secondary-400 uppercase tracking-widest">Next Month Synthesis</span>
              <span className="font-display font-black text-xl text-status-success">Birr 68,500</span>
            </div>
            <div className="flex justify-between items-center p-5 bg-secondary-50/50 rounded-2xl border border-secondary-100">
              <span className="text-[11px] font-black text-secondary-400 uppercase tracking-widest">Quarterly Forecast</span>
              <span className="font-display font-black text-xl text-primary-900">Birr 245,000</span>
            </div>
            <div className="flex justify-between items-center p-5 bg-primary-900 rounded-2xl border border-primary-800 shadow-xl shadow-primary-900/10">
              <span className="text-[11px] font-black text-primary-200 uppercase tracking-widest">Annual Yield Projection</span>
              <span className="font-display font-black text-xl text-accent-400">Birr 1,250,000</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -5 }}
          className="bg-white p-10 rounded-[3rem] shadow-premium border border-secondary-100"
        >
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-accent-50 rounded-2xl">
              <ShieldCheckIcon className="h-6 w-6 text-accent-600" />
            </div>
            <h3 className="text-2xl font-display font-black text-primary-900 tracking-tight">Risk Exposure Audit</h3>
          </div>
          <div className="space-y-6">
            <div className="flex justify-between items-center p-5 bg-secondary-50/50 rounded-2xl border border-secondary-100">
              <span className="text-[11px] font-black text-secondary-400 uppercase tracking-widest">Systematic Risk Index</span>
              <span className="font-display font-black text-xl text-status-warning">Medium (6.2/10)</span>
            </div>
            <div className="flex justify-between items-center p-5 bg-secondary-50/50 rounded-2xl border border-secondary-100">
              <span className="text-[11px] font-black text-secondary-400 uppercase tracking-widest">Incident Frequency Velocity</span>
              <span className="font-display font-black text-xl text-status-success">Decreasing</span>
            </div>
            <div className="flex justify-between items-center p-5 bg-secondary-50/50 rounded-2xl border border-secondary-100">
              <span className="text-[11px] font-black text-secondary-400 uppercase tracking-widest">Registry Volatility Variance</span>
              <span className="font-display font-black text-xl text-status-error">High Portfolio Alert</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Customer Segmentation */}
      <div className="bg-primary-900 p-12 rounded-[3.5rem] shadow-premium relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-accent-500/5 blur-[100px] rounded-full pointer-events-none"></div>
        <h3 className="text-2xl font-display font-black text-white mb-10 tracking-tight relative z-10 flex items-center gap-4">
          <div className="p-3 bg-white/10 rounded-2xl">
            <UserGroupIcon className="h-6 w-6 text-accent-400" />
          </div>
          Principal Segmentation Registry
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
          {[
            { label: 'Elite Node Network', value: '2,345', sub: 'Premium > Birr 5K', color: 'text-accent-400', bg: 'bg-white/5 border-white/10' },
            { label: 'Standard Tier Registry', value: '4,567', sub: 'Premium Birr 1K-5K', color: 'text-primary-100', bg: 'bg-white/5 border-white/10' },
            { label: 'Growth Node Intake', value: '1,890', sub: 'Onboarded < 6M', color: 'text-status-success', bg: 'bg-white/5 border-white/10' },
            { label: 'Volatility Risk Alert', value: '678', sub: 'Low Engagement Score', color: 'text-status-error', bg: 'bg-white/5 border-white/10' }
          ].map((seg, i) => (
            <div key={i} className={clsx("p-8 rounded-[2rem] border transition-all hover:bg-white/10", seg.bg)}>
              <div className={clsx("text-4xl font-display font-black mb-2", seg.color)}>{seg.value}</div>
              <div className="text-[11px] font-black text-white uppercase tracking-widest mb-1">{seg.label}</div>
              <div className="text-[9px] font-bold text-white/40 uppercase tracking-widest">{seg.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {[
          {
            title: 'Agent Network Yield',
            icon: UsersIcon,
            metrics: [
              { label: 'Conversion Synthesis', value: '24.5%' },
              { label: 'Top Performer Payout', value: 'Birr 45,230' },
              { label: 'Network Expansion Rate', value: '12 Identities/Mo' }
            ]
          },
          {
            title: 'Cycle Resolution Velocity',
            icon: ClockIcon,
            metrics: [
              { label: 'Adjudication Cycle Mean', value: '4.2 Units' },
              { label: 'First Resolution Success', value: '78.5%' },
              { label: 'Satisfaction Core Index', value: '4.6/5.0' }
            ]
          },
          {
            title: 'Digital Ecosystem Intake',
            icon: DevicePhoneMobileIcon,
            metrics: [
              { label: 'Mobile Interface Adoption', value: '68.4%' },
              { label: 'Autonomous Acquisitions', value: '42.1%' },
              { label: 'Self-Service Threshold', value: '55.7%' }
            ]
          }
        ].map((sec, i) => (
          <div key={i} className="bg-white p-10 rounded-[3rem] shadow-premium border border-secondary-100">
            <h3 className="text-xl font-display font-black text-primary-900 mb-8 flex items-center gap-3">
              <div className="p-2.5 bg-secondary-50 rounded-xl">
                <sec.icon className="h-5 w-5 text-primary-900" />
              </div>
              {sec.title}
            </h3>
            <div className="space-y-6">
              {sec.metrics.map((m, j) => (
                <div key={j} className="flex justify-between items-center border-b border-secondary-50 pb-4 last:border-0 last:pb-0">
                  <span className="text-[11px] font-black text-secondary-400 uppercase tracking-widest">{m.label}</span>
                  <span className="text-sm font-black text-primary-900">{m.value}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const RealTimeMonitor = () => {
  const [realTimeData, setRealTimeData] = useState({
    activeUsers: 0,
    currentRequests: 0,
    systemLoad: 0,
    errorRate: 0
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setRealTimeData({
        activeUsers: Math.floor(Math.random() * 100) + 50,
        currentRequests: Math.floor(Math.random() * 20) + 5,
        systemLoad: Math.floor(Math.random() * 30) + 20,
        errorRate: Math.floor(Math.random() * 2) + 0.1
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-primary-900 p-12 rounded-[3.5rem] shadow-premium relative overflow-hidden text-white">
      <div className="absolute top-0 right-0 w-1/2 h-full bg-accent-500/10 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-12 relative z-10">
        <div>
          <h3 className="text-3xl font-display font-black tracking-tight">System Live Operations</h3>
          <p className="text-primary-100/60 text-[10px] font-black uppercase tracking-[3px] mt-2 flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-accent-400 animate-pulse"></span>
            Real-time Infrastructure Telemetry Engine
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-black text-accent-400 uppercase tracking-widest mb-1">Audit Timestamp</p>
          <p className="text-2xl font-mono font-black">{moment().format('HH:mm:ss')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
        {[
          { label: 'Authenticated Principals', value: realTimeData.activeUsers, color: 'text-accent-400', icon: UsersIcon },
          { label: 'Active Registry Requests', value: realTimeData.currentRequests, color: 'text-status-success', icon: ArrowPathIcon },
          { label: 'Compute Resource Load', value: realTimeData.systemLoad + '%', color: 'text-white', icon: ChartBarIcon },
          { label: 'Input Variance Rate', value: realTimeData.errorRate + '%', color: 'text-status-error', icon: ExclamationTriangleIcon }
        ].map((stat, i) => (
          <div key={i} className="bg-white/5 backdrop-blur-md p-10 rounded-[2.5rem] border border-white/10 group hover:bg-white/10 transition-all">
            <div className={clsx("text-5xl font-display font-black mb-6", stat.color)}>{stat.value}</div>
            <p className="text-[10px] font-black uppercase tracking-[2px] text-primary-100/40 group-hover:text-white transition-colors">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const AIInsights = () => {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAIInsights();
  }, []);

  const fetchAIInsights = async () => {
    try {
      setLoading(true);
      const mockInsights = [
        {
          id: 1,
          type: 'prediction',
          title: 'Claims Surge Projection',
          description: 'AI predicts 15% increase in motor claims next month due to seasonal factors',
          confidence: 87,
          impact: 'high',
          recommendation: 'Increase reserve funds and prepare additional claim officers'
        },
        {
          id: 2,
          type: 'optimization',
          title: 'Premium Pricing Opportunity',
          description: 'Analysis shows 8% premium increase possible in property insurance without affecting customer retention',
          confidence: 92,
          impact: 'medium',
          recommendation: 'Implement gradual premium adjustments for property policies'
        },
        {
          id: 3,
          type: 'risk',
          title: 'Fraud Detection Alert',
          description: 'Unusual claim pattern detected in Addis Ababa region - potential organized fraud',
          confidence: 78,
          impact: 'high',
          recommendation: 'Initiate enhanced verification process for claims from Addis Ababa'
        },
        {
          id: 4,
          type: 'opportunity',
          title: 'Market Expansion Synthesis',
          description: 'Customer data analysis suggests strong potential in Tigray region for product expansion',
          confidence: 85,
          impact: 'medium',
          recommendation: 'Launch targeted marketing campaign in Tigray region'
        }
      ];
      setInsights(mockInsights);
    } catch (error) {
      console.error('Failed to fetch AI insights');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex justify-between items-center px-4">
        <div>
          <h3 className="text-3xl font-display font-black text-primary-900 tracking-tight">AI Augmented Intelligence</h3>
          <p className="text-[10px] font-black text-secondary-400 uppercase tracking-[3px] mt-2">Neural Network Decision Support</p>
        </div>
        <div className="p-4 bg-primary-900 rounded-3xl shadow-xl shadow-primary-900/20">
          <SparklesIcon className="h-8 w-8 text-accent-400" />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-40 bg-white rounded-[3rem] border border-secondary-100 shadow-premium">
          <LoadingSpinner message="Consulting Neural Decision Matrix..." />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {insights.map((insight) => (
            <motion.div
              whileHover={{ scale: 1.02 }}
              key={insight.id}
              className="group bg-white rounded-[3rem] shadow-premium border border-secondary-100 overflow-hidden flex flex-col"
            >
              <div className="p-10 flex-1">
                <div className="flex items-start justify-between mb-8">
                  <div className={clsx(
                    "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest",
                    insight.impact === 'high' ? 'bg-status-error/10 text-status-error' :
                      insight.impact === 'medium' ? 'bg-status-warning/10 text-status-warning' :
                        'bg-status-info/10 text-status-info'
                  )}>
                    {insight.impact} impact index
                  </div>
                  <div className="text-xs font-black text-secondary-400 bg-secondary-50 px-3 py-1 rounded-lg border border-secondary-100">
                    {insight.confidence}% Neural Confidence
                  </div>
                </div>

                <h4 className="text-2xl font-display font-black text-primary-900 tracking-tight mb-4 group-hover:text-accent-600 transition-colors">{insight.title}</h4>
                <p className="text-secondary-500 font-medium text-sm leading-relaxed mb-10">{insight.description}</p>

                <div className="bg-primary-900 p-8 rounded-[2rem] border border-primary-800 shadow-xl shadow-primary-900/10 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-accent-500/10 blur-3xl rounded-full"></div>
                  <p className="text-accent-400 text-[10px] font-black uppercase tracking-[2px] mb-3 relative z-10">Neural Recommendation</p>
                  <p className="text-sm font-bold text-white leading-relaxed relative z-10">{insight.recommendation}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

const ComplianceDashboard = () => {
  const [complianceData, setComplianceData] = useState({
    regulatoryFilings: [],
    auditStatus: {},
    complianceScore: 0,
    upcomingDeadlines: []
  });

  useEffect(() => {
    fetchComplianceData();
  }, []);

  const fetchComplianceData = async () => {
    try {
      const response = await api.get('/compliance/dashboard');
      setComplianceData(response.data);
    } catch (error) {
      console.error('Failed to fetch compliance data');
      setComplianceData({
        regulatoryFilings: [
          { id: 1, type: 'Fiscal Transparency Report', status: 'completed', dueDate: '2024-02-15', submittedDate: '2024-02-10' },
          { id: 2, type: 'Risk Exposure Audit', status: 'pending', dueDate: '2024-02-28', submittedDate: null },
          { id: 3, type: 'Regulatory Data Feed', status: 'overdue', dueDate: '2024-01-31', submittedDate: null }
        ],
        auditStatus: {
          lastAudit: '2024-01-15',
          nextAudit: '2024-07-15',
          status: 'compliant',
          findings: 2
        },
        complianceScore: 94.5,
        upcomingDeadlines: [
          { id: 1, description: 'Annual Regulatory Filing', dueDate: '2024-03-31', daysLeft: 15 },
          { id: 2, description: 'Neural Privacy Audit', dueDate: '2024-04-15', daysLeft: 30 },
          { id: 3, description: 'Balance Sheet Reconciliation', dueDate: '2024-05-01', daysLeft: 46 }
        ]
      });
    }
  };

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          <div className="bg-white p-12 rounded-[3.5rem] shadow-premium border border-secondary-100">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h3 className="text-3xl font-display font-black text-primary-900 tracking-tight">Regulatory Scorecard</h3>
                <p className="text-[10px] font-black text-secondary-400 uppercase tracking-[3px] mt-2">Aggregate Compliance Health Index</p>
              </div>
              <div className="text-6xl font-display font-black text-status-success">{complianceData.complianceScore}%</div>
            </div>
            <div className="w-full bg-secondary-100 rounded-full h-4 overflow-hidden p-1 border border-secondary-50 shadow-inner">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${complianceData.complianceScore}%` }}
                className="bg-status-success h-full rounded-full shadow-lg shadow-status-success/20"
              ></motion.div>
            </div>
            <p className="text-[10px] font-bold text-secondary-400 mt-6 uppercase tracking-widest text-center">Protocol Integrity threshold: 90% Base Validation</p>
          </div>

          <div className="bg-white rounded-[3.5rem] shadow-premium border border-secondary-100 overflow-hidden">
            <div className="p-10 border-b border-secondary-50 bg-secondary-50/30">
              <h3 className="text-xl font-display font-black text-primary-900 tracking-tight">Registry Filing Status</h3>
            </div>
            <div className="p-4 space-y-4">
              {complianceData.regulatoryFilings.map((filing) => (
                <div key={filing.id} className="flex items-center justify-between p-6 bg-secondary-50/50 rounded-[2rem] border border-secondary-100 hover:bg-white transition-all group">
                  <div className="flex items-center gap-6">
                    <div className={clsx(
                      "p-4 rounded-2xl shadow-sm group-hover:scale-110 transition-transform",
                      filing.status === 'completed' ? 'bg-status-success/10 text-status-success' :
                        filing.status === 'pending' ? 'bg-status-warning/10 text-status-warning' :
                          'bg-status-error/10 text-status-error'
                    )}>
                      <DocumentCheckIcon className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="font-display font-black text-primary-900 text-lg leading-tight">{filing.type}</p>
                      <p className="text-[10px] text-secondary-400 font-black uppercase tracking-widest mt-1.5">
                        Registry Deadline: {moment(filing.dueDate).format('MMM D, YYYY')}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={clsx(
                      "px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest",
                      filing.status === 'completed' ? 'bg-status-success text-white' :
                        filing.status === 'pending' ? 'bg-status-warning text-white' :
                          'bg-status-error text-white'
                    )}>
                      {filing.status}
                    </span>
                    {filing.submittedDate && (
                      <p className="text-[10px] text-secondary-400 font-black uppercase tracking-widest mt-2 italic">
                        Logged: {moment(filing.submittedDate).format('MMM D')}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-10">
          <div className="bg-primary-900 p-10 rounded-[3.5rem] shadow-premium text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent-500/10 blur-3xl rounded-full"></div>
            <h3 className="text-xl font-display font-black mb-10 tracking-tight relative z-10">Last External Audit</h3>

            <div className="space-y-10 relative z-10">
              <div className="flex justify-between items-center bg-white/5 p-6 rounded-[2rem] border border-white/10">
                <span className="text-[11px] font-black text-primary-300 uppercase tracking-widest">Registry Log</span>
                <span className="font-mono font-black text-white">{moment(complianceData.auditStatus?.lastAudit).format('MMM D, YYYY')}</span>
              </div>

              <div className="flex justify-between items-center bg-white/5 p-6 rounded-[2rem] border border-white/10">
                <span className="text-[11px] font-black text-primary-300 uppercase tracking-widest">Next Validation</span>
                <span className="font-mono font-black text-accent-400">{moment(complianceData.auditStatus?.nextAudit).format('MMM D, YYYY')}</span>
              </div>

              <div className="bg-white p-8 rounded-[2rem] text-center shadow-2xl">
                <p className="text-[10px] font-black text-secondary-400 uppercase tracking-widest mb-2">Audit Compliance Tier</p>
                <div className="text-3xl font-display font-black text-primary-900 mb-6 uppercase tracking-[1px]">{complianceData.auditStatus?.status}</div>

                {complianceData.auditStatus?.findings > 0 && (
                  <div className="p-4 bg-status-warning/10 rounded-2xl border border-status-warning/20">
                    <p className="text-xs font-black text-status-warning uppercase tracking-tight">
                      {complianceData.auditStatus.findings} Points Require Action
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white p-10 rounded-[3.5rem] shadow-premium border border-secondary-100">
            <h3 className="text-sm font-black text-primary-900 uppercase tracking-[3px] mb-8 flex items-center gap-3">
              <ClockIcon className="h-5 w-5 text-accent-600" />
              Critical Milestones
            </h3>
            <div className="space-y-6">
              {complianceData.upcomingDeadlines.map((deadline) => (
                <div key={deadline.id} className="p-6 bg-secondary-50/30 rounded-[2rem] border border-secondary-100 hover:shadow-xl hover:bg-white transition-all group">
                  <p className="font-display font-black text-primary-900 leading-tight group-hover:text-accent-600 transition-colors">{deadline.description}</p>
                  <p className="text-[10px] text-secondary-400 font-bold uppercase tracking-widest mt-2">{moment(deadline.dueDate).format('MMM D, YYYY')}</p>
                  <div className="mt-5 flex items-center justify-between">
                    <div className="h-1.5 flex-1 bg-secondary-100 rounded-full overflow-hidden mr-4">
                      <div className={clsx(
                        "h-full rounded-full transition-all duration-1000",
                        deadline.daysLeft <= 7 ? 'bg-status-error' :
                          deadline.daysLeft <= 14 ? 'bg-status-warning' :
                            'bg-primary-900'
                      )} style={{ width: `${100 - (deadline.daysLeft * 2)}%` }}></div>
                    </div>
                    <span className={clsx(
                      "text-[10px] font-black uppercase whitespace-nowrap",
                      deadline.daysLeft <= 7 ? 'text-status-error' : 'text-primary-900'
                    )}>
                      T - {deadline.daysLeft} Days
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const EnhancedAnalyticsTab = ({ data, timeRange, onTimeRangeChange }) => {
  const [selectedView, setSelectedView] = useState('overview');

  const views = [
    { id: 'overview', name: 'Performance Synergy', component: () => <DashboardAnalytics data={data} timeRange={timeRange} /> },
    { id: 'advanced', name: 'Neural Synthesis', component: () => <AdvancedAnalytics data={data} timeRange={timeRange} /> },
    { id: 'realtime', name: 'Live Telemetry', component: RealTimeMonitor },
    { id: 'ai-insights', name: 'Augmented Logic', component: AIInsights },
    { id: 'compliance', name: 'Regulatory Vault', component: ComplianceDashboard }
  ];

  const SelectedComponent = views.find(view => view.id === selectedView)?.component;

  return (
    <div className="space-y-10 animate-fade-in">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 bg-white p-3 rounded-[2.5rem] shadow-premium border border-secondary-100">
        <div className="flex flex-wrap items-center gap-2 p-1.5 bg-secondary-100 rounded-[2rem] border border-secondary-200 shadow-inner">
          {views.map((view) => (
            <button
              key={view.id}
              onClick={() => setSelectedView(view.id)}
              className={clsx(
                "px-6 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all duration-300",
                selectedView === view.id
                  ? "bg-white text-primary-900 shadow-premium border border-secondary-200"
                  : "text-secondary-500 hover:text-primary-800 hover:bg-white/50"
              )}
            >
              {view.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 bg-secondary-50 px-6 py-3 rounded-2xl border border-secondary-100 w-full lg:w-auto">
          <span className="text-[10px] font-black text-secondary-400 uppercase tracking-widest">Temporal Focus:</span>
          <select
            value={timeRange}
            onChange={(e) => onTimeRangeChange(e.target.value)}
            className="bg-transparent border-none focus:ring-0 text-sm font-black text-primary-900 uppercase tracking-tight cursor-pointer"
          >
            <option value="1h">Immediate Hour</option>
            <option value="24h">Daily Cycle</option>
            <option value="7d">Weekly Sprint</option>
            <option value="30d">Monthly Quarter</option>
            <option value="90d">Quarterly Audit</option>
            <option value="1y">Fiscal Year</option>
          </select>
        </div>
      </div>

      <div className="transition-all duration-500">
        {SelectedComponent && <SelectedComponent />}
      </div>
    </div>
  );
};



// Add export for new components
// Financial Reporting Tab (Admin/Manager View)
const FinancialReportingTab = () => {
  const [showFullAudit, setShowFullAudit] = useState(false);
  const [reportData, setReportData] = useState({
    totalRevenue: 0,
    paidClaims: 0,
    paidCommissions: 0,
    recentActivity: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFinanceData = async () => {
      try {
        setLoading(true);
        const [logsRes, statsRes] = await Promise.all([
          api.get('/reports/financial-logs'),
          api.get('/reports/stats-summary')
        ]);

        setReportData({
          recentActivity: logsRes.data.logs || [],
          totalRevenue: statsRes.data.gwpGrowth?.raw || 0,
          paidClaims: statsRes.data.lossRatio?.raw || 0,
          paidCommissions: statsRes.data.paidCommissions || 0
        });
      } catch (error) {
        console.error("Failed to fetch financial reporting data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchFinanceData();
  }, []);

  if (showFullAudit) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center px-4">
          <button
            onClick={() => setShowFullAudit(false)}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-secondary-400 hover:text-primary-900 transition-colors"
          >
            <ArrowTrendingDownIcon className="h-4 w-4 rotate-90" />
            Return to High-Level Synthesis
          </button>
          <h3 className="text-xl font-display font-black text-primary-900 uppercase tracking-tighter">Comprehensive Ledger Audit</h3>
        </div>
        <div className="bg-white rounded-[3rem] shadow-premium border border-secondary-100 p-8">
          <FinancialManager />
        </div>
      </div>
    );
  }

  if (loading) return <LoadingSpinner message="Synthesizing financial datasets..." />;

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-primary-900 p-10 rounded-[2.5rem] shadow-premium text-white relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-accent-500/10 blur-[60px] rounded-full pointer-events-none group-hover:bg-accent-500/20 transition-all duration-700"></div>
          <p className="text-accent-400 text-[10px] font-black uppercase tracking-[3px] mb-4">Gross Written Premium</p>
          <h3 className="text-4xl font-display font-black tracking-tight">Birr {reportData.totalRevenue.toLocaleString()}</h3>
          <div className="mt-8 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-white/40">
            <div className="h-1.5 w-1.5 rounded-full bg-status-success animate-pulse"></div>
            Real-time Liquidity Feed
          </div>
        </div>

        <div className="bg-white p-10 rounded-[2.5rem] shadow-premium border border-secondary-100">
          <p className="text-secondary-400 text-[10px] font-black uppercase tracking-[3px] mb-4">Capital Outflow (Claims)</p>
          <h3 className="text-4xl font-display font-black text-primary-900 tracking-tight">Birr {reportData.paidClaims.toLocaleString()}</h3>
          <p className="text-[10px] text-status-error font-black uppercase tracking-widest mt-8">Settled Obligations</p>
        </div>

        <div className="bg-white p-10 rounded-[2.5rem] shadow-premium border border-secondary-100">
          <p className="text-secondary-400 text-[10px] font-black uppercase tracking-[3px] mb-4">Acquisition Overheads</p>
          <h3 className="text-4xl font-display font-black text-primary-900 tracking-tight">Birr {reportData.paidCommissions.toLocaleString()}</h3>
          <p className="text-[10px] text-primary-600 font-black uppercase tracking-widest mt-8">Commission Distributions</p>
        </div>
      </div>

      <div className="bg-white p-10 rounded-[3rem] shadow-premium border border-secondary-100">
        <div className="flex justify-between items-center mb-10">
          <h3 className="text-xl font-display font-black text-primary-900 flex items-center gap-4">
            <div className="p-3 bg-secondary-100 rounded-2xl">
              <ClockIcon className="h-6 w-6 text-primary-900" />
            </div>
            Fiscal Audit Trail
          </h3>
          <button
            onClick={() => setShowFullAudit(true)}
            className="px-6 py-3 bg-primary-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all shadow-lg shadow-primary-900/10"
          >
            Deep Ledger Analysis
          </button>
        </div>

        <div className="space-y-4">
          {reportData.recentActivity.length > 0 ? reportData.recentActivity.map((act) => (
            <motion.div
              whileHover={{ x: 5 }}
              key={act.id}
              className="flex items-center justify-between p-6 bg-secondary-50/50 rounded-[2rem] border border-secondary-100 hover:bg-white hover:shadow-premium transition-all duration-300"
            >
              <div className="flex items-center gap-6">
                <div className={clsx(
                  "h-14 w-14 rounded-2xl flex items-center justify-center shadow-sm",
                  act.type === 'claim' ? 'bg-status-error/10 text-status-error' :
                    act.type === 'commission' ? 'bg-primary-100 text-primary-900' :
                      'bg-status-success/10 text-status-success'
                )}>
                  <CurrencyDollarIcon className="h-7 w-7" />
                </div>
                <div>
                  <p className="font-display font-black text-primary-900 text-lg leading-tight">{act.action}</p>
                  <p className="text-[11px] text-secondary-500 font-medium mt-1">
                    Beneficiary: <span className="font-bold text-primary-900">{act.recipient}</span> •
                    Authorized by: <span className="font-bold text-primary-900">{act.manager}</span>
                  </p>
                  {act.reference && <p className="text-[9px] font-mono text-secondary-300 mt-2 uppercase">Ref Trace: {act.reference}</p>}
                </div>
              </div>
              <div className="text-right">
                <p className={clsx(
                  "text-xl font-display font-black",
                  act.type === 'premium' ? 'text-status-success' : 'text-primary-900'
                )}>
                  {act.type === 'premium' ? '+' : '-'} Birr {act.amount.toLocaleString()}
                </p>
                <p className="text-[10px] text-secondary-400 font-black uppercase tracking-widest mt-2">{moment(act.date).format('MMM D, HH:mm')}</p>
              </div>
            </motion.div>
          )) : (
            <div className="py-20 text-center bg-secondary-50/30 rounded-[2.5rem] border-2 border-dashed border-secondary-100">
              <CurrencyDollarIcon className="h-12 w-12 text-secondary-200 mx-auto mb-4" />
              <p className="text-secondary-400 font-black uppercase tracking-widest text-xs">No Fiscal Records in Current Cycle</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export { AdvancedAnalytics, RealTimeMonitor, AIInsights, ComplianceDashboard };

export default AdminDashboard;