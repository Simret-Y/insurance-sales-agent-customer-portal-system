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
  BanknotesIcon
} from "@heroicons/react/24/outline";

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
    // Handle both nested data from AdvancedSearch and flat updates from pagination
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
    return <LoadingSpinner message="Loading admin dashboard..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">Comprehensive insurance management overview</p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>

          <Button onClick={fetchDashboardData} variant="outline">
            <ArrowPathIcon className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Critical Alerts */}
      {dashboardData.alerts.length > 0 && (
        <div className="space-y-2">
          {dashboardData.alerts.map((alert, index) => (
            <div key={index} className={`p-4 rounded-lg border-l-4 flex items-center justify-between ${alert.priority === 'critical' ? 'bg-red-50 border-red-500' :
              alert.priority === 'high' ? 'bg-orange-50 border-orange-500' :
                alert.priority === 'medium' ? 'bg-yellow-50 border-yellow-500' :
                  'bg-blue-50 border-blue-500'
              }`}>
              <div className="flex items-center gap-3">
                <BellAlertIcon className={`h-5 w-5 ${alert.priority === 'critical' ? 'text-red-600' :
                  alert.priority === 'high' ? 'text-orange-600' :
                    alert.priority === 'medium' ? 'text-yellow-600' :
                      'text-blue-600'
                  }`} />
                <div>
                  <p className="font-medium text-gray-900">{alert.title}</p>
                  <p className="text-sm text-gray-600">{alert.message}</p>
                </div>
              </div>
              <div className="flex gap-2">
                {alert.actions?.map((action, actionIndex) => (
                  <Button
                    key={actionIndex}
                    size="sm"
                    variant={action.primary ? "default" : "outline"}
                    onClick={() => navigate(action.link)}
                  >
                    {action.label}
                  </Button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm ${activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                <Icon className="h-5 w-5" />
                {tab.name}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {renderTabContent()}
      </div>
    </div>
  );
};

// Overview Tab Component
const OverviewTab = ({ data, onRefresh, setActiveTab }) => {
  const navigate = useNavigate();
  const { metrics, recentClaims, recentPolicies, charts } = data;

  return (
    <div className="space-y-6">
      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="Total Revenue"
          value={metrics?.totalRevenue ? `ETB ${metrics.totalRevenue.toLocaleString()}` : 'ETB 0'}
          change={metrics?.revenueChange || '+0%'}
          trend={metrics?.revenueChange?.startsWith('+') ? 'up' : 'down'}
          icon={<CurrencyDollarIcon className="h-6 w-6" />}
          color="green"
        />

        <KPICard
          title="Active Policies"
          value={metrics?.activePolicies || 0}
          change={metrics?.policiesChange || '+0%'}
          trend={metrics?.policiesChange?.startsWith('+') ? 'up' : 'down'}
          icon={<DocumentCheckIcon className="h-6 w-6" />}
          color="blue"
        />

        <KPICard
          title="Pending Claims"
          value={metrics?.pendingClaims || 0}
          change={metrics?.claimsChange || '+0%'}
          trend={metrics?.claimsChange?.startsWith('+') ? 'up' : 'down'}
          icon={<ExclamationTriangleIcon className="h-6 w-6" />}
          color="orange"
        />

        <KPICard
          title="System Health"
          value={data.systemHealth?.status === 'healthy' ? 'Good' : 'Issues'}
          change={null}
          trend={null}
          icon={<ShieldCheckIcon className="h-6 w-6" />}
          color={data.systemHealth?.status === 'healthy' ? 'green' : 'red'}
        />
      </div>

      {/* Quick Actions */}
      <Card className="p-6 bg-slate-900 border-none shadow-2xl overflow-hidden relative group">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-600/20 to-transparent pointer-events-none"></div>
        <h3 className="text-lg font-bold text-white mb-6 relative z-10 flex items-center gap-2">
          <ShieldCheckIcon className="h-5 w-5 text-primary-400" />
          Administrative Quick Actions
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 relative z-10">
          <Button
            onClick={() => navigate('/dashboard/policies/new')}
            className="h-24 flex flex-col items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 border-none shadow-lg transform transition hover:-translate-y-1 rounded-2xl"
          >
            <PlusIcon className="h-7 w-7" />
            <span className="text-xs font-black uppercase tracking-widest">New Policy</span>
          </Button>
          <Button
            onClick={() => setActiveTab('users')}
            variant="outline"
            className="h-24 flex flex-col items-center justify-center gap-2 text-white border-white/20 hover:bg-white/10 hover:border-white shadow-lg transform transition hover:-translate-y-1 rounded-2xl"
          >
            <UserGroupIcon className="h-7 w-7" />
            <span className="text-xs font-black uppercase tracking-widest">Manage Users</span>
          </Button>
          <Button
            onClick={() => setActiveTab('analytics')}
            variant="outline"
            className="h-24 flex flex-col items-center justify-center gap-2 text-white border-white/20 hover:bg-white/10 hover:border-white shadow-lg transform transition hover:-translate-y-1 rounded-2xl"
          >
            <ChartPieIcon className="h-7 w-7" />
            <span className="text-xs font-black uppercase tracking-widest">View Analytics</span>
          </Button>
          <Button
            onClick={() => setActiveTab('system')}
            variant="outline"
            className="h-24 flex flex-col items-center justify-center gap-2 text-white border-white/20 hover:bg-white/10 hover:border-white shadow-lg transform transition hover:-translate-y-1 rounded-2xl"
          >
            <Cog6ToothIcon className="h-7 w-7" />
            <span className="text-xs font-black uppercase tracking-widest">System Health</span>
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card title="Policy Portfolio Distribution">
          <div className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts?.policyDistribution || []}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {(charts?.policyDistribution || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'][index % 5]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-2 flex-wrap">
            {(charts?.policyDistribution || []).map((entry, index) => (
              <div key={index} className="flex items-center gap-1">
                <div className="h-2 w-2 rounded-full" style={{ backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'][index % 5] }}></div>
                <span className="text-[10px] font-bold text-gray-500 uppercase">{entry.name}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Claims Tracker */}
        <Card title="Recent Claims (Live)">
          <div className="space-y-4 mt-4">
            {(recentClaims && recentClaims.length > 0) ? recentClaims.map(claim => (
              <div key={claim.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-white rounded-lg shadow-sm flex items-center justify-center font-black text-sm text-primary-600 border border-gray-100">
                    {claim.type[0]}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">{claim.id}</p>
                    <p className="text-[10px] text-gray-400 uppercase font-black tracking-tight">{claim.type} Insurance</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-slate-800">ETB {claim.amount}</p>
                  <span className={`text-[10px] font-bold uppercase ${claim.status === 'approved' ? 'text-emerald-600' :
                    claim.status === 'rejected' ? 'text-rose-600' :
                      'text-amber-600'
                    }`}>{claim.status}</span>
                </div>
              </div>
            )) : (
              <div className="text-center py-8 text-gray-400 font-bold text-sm italic">No recent claims filed</div>
            )}
            <button onClick={() => setActiveTab('claims')} className="w-full py-3 text-[10px] font-black text-primary-600 hover:bg-primary-50 rounded-xl transition-all uppercase tracking-widest border border-dashed border-primary-200 mt-2">
              View Full Claims Registry
            </button>
          </div>
        </Card>
      </div>

      {/* Recent Activity Log */}
      <Card className="p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <ClockIcon className="h-5 w-5 text-gray-400" />
          Real-Time Audit Feed
        </h3>
        <div className="space-y-4">
          {data.recentActivity?.map((activity, index) => (
            <div key={index} className="flex items-start gap-4 p-4 border-l-4 border-primary-500 bg-slate-50 rounded-r-2xl group hover:bg-white transition-all shadow-sm">
              <div className={`p-2.5 rounded-xl shadow-inner ${activity.type === 'policy_created' ? 'bg-green-100 text-green-600' :
                activity.type === 'user_registered' ? 'bg-blue-100 text-blue-600' :
                  activity.type === 'claim_submitted' ? 'bg-orange-100 text-orange-600' :
                    activity.type === 'payment_processed' ? 'bg-emerald-100 text-emerald-600' :
                      'bg-gray-100 text-gray-600'
                }`}>
                {activity.type === 'policy_created' && <ShieldCheckIcon className="h-5 w-5" />}
                {activity.type === 'user_registered' && <UserGroupIcon className="h-5 w-5" />}
                {activity.type === 'claim_submitted' && <ClipboardDocumentCheckIcon className="h-5 w-5" />}
                {activity.type === 'payment_processed' && <CurrencyDollarIcon className="h-5 w-5" />}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <p className="text-sm font-bold text-slate-800 leading-tight">{activity.description}</p>
                  {activity.amount && (
                    <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                      ETB {activity.amount.toLocaleString()}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">{moment(activity.timestamp).fromNow()}</p>
                  <span className="h-1 w-1 bg-slate-200 rounded-full"></span>
                  <p className="text-[10px] text-primary-500 font-bold hover:underline cursor-pointer">Explore Event</p>
                </div>
              </div>
            </div>
          )) || <div className="text-center py-4 text-gray-400 italic">No recent system activity</div>}
        </div>
      </Card>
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
    { key: 'fullName', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'role', label: 'Role', sortable: true },
    {
      key: 'isActive', label: 'Status', sortable: true,
      render: (value) => (
        <span className={`px-2 py-1 rounded text-xs font-bold ${value ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
          {value ? 'Active' : 'Inactive'}
        </span>
      )
    },
    {
      key: 'createdAt', label: 'Joined', sortable: true,
      render: (value) => moment(value).format('MMM D, YYYY')
    },
    {
      key: 'actions', label: 'Actions',
      render: (value, row) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/users/${row._id}`); }}>
            <EyeIcon className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/users/${row._id}/edit`); }}>
            <PencilIcon className="h-4 w-4" />
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-4">
        <div className="flex-1">
          <AdvancedSearch
            onSearch={onSearch}
            filters={searchFilters}
            placeholder="Search users by name, email, or ID..."
          />
        </div>
        <Button onClick={() => navigate('/dashboard/users/new')} className="whitespace-nowrap">
          <PlusIcon className="h-5 w-5 mr-1" />
          Add User
        </Button>
      </div>

      {selectedUsers.length > 0 && (
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">
              {selectedUsers.length} users selected
            </span>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => handleBulkAction('activate')}>
                Activate
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleBulkAction('deactivate')}>
                Deactivate
              </Button>
            </div>
          </div>
        </Card>
      )}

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
      />
    </div>
  );
};

// Policies Tab Component
const PoliciesTab = ({ searchFilters, onSearch, handleBulkAction }) => {
  const navigate = useNavigate();
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedPolicies, setSelectedPolicies] = useState([]);

  useEffect(() => {
    fetchPolicies();
  }, [searchFilters]);

  const fetchPolicies = async () => {
    try {
      setLoading(true);
      const response = await api.get('/policies/search', { params: searchFilters });
      setPolicies(response.data.data || []);
    } catch (error) {
      toast.error('Failed to fetch policies');
    } finally {
      setLoading(false);
    }
  };

  const policyColumns = [
    { key: 'policyNumber', label: 'Policy Number', sortable: true },
    { key: 'productName', label: 'Product', sortable: true },
    {
      key: 'status', label: 'Status', sortable: true,
      render: (value) => (
        <span className={`px-2 py-1 rounded text-xs font-bold ${value === 'active' ? 'bg-green-100 text-green-800' :
          value === 'pending_payment' ? 'bg-yellow-100 text-yellow-800 animate-pulse' :
            value === 'pending' ? 'bg-yellow-100 text-yellow-800' :
              value === 'expired' ? 'bg-gray-100 text-gray-800' :
                'bg-red-100 text-red-800'
          }`}>
          {value?.replace('_', ' ')}
        </span>
      )
    },
    {
      key: 'sumInsured', label: 'Sum Insured',
      render: (value) => `$${value?.toLocaleString() || 0}`
    },
    {
      key: 'premiumBreakdown.totalPayable', label: 'Premium',
      render: (value, row) => `$${row.premiumBreakdown?.totalPayable?.toLocaleString() || 0}`
    },
    {
      key: 'customerId', label: 'Customer',
      render: (value) => value?.fullName || 'Unknown'
    },
    {
      key: 'actions', label: 'Actions',
      render: (value, row) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => navigate(`/dashboard/policies/${row._id}`)}>
            <EyeIcon className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="outline" onClick={() => navigate(`/dashboard/policies/${row._id}/edit`)}>
            <PencilIcon className="h-4 w-4" />
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <AdvancedSearch
        onSearch={onSearch}
        filters={searchFilters}
        placeholder="Search policies by number, customer, or product..."
      />

      {selectedPolicies.length > 0 && (
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">
              {selectedPolicies.length} policies selected
            </span>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => handleBulkAction('approve')}>
                Approve
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleBulkAction('reject')}>
                Reject
              </Button>
            </div>
          </div>
        </Card>
      )}

      <DataTable
        columns={policyColumns}
        data={policies}
        loading={loading}
        selectable={true}
        selectedRows={selectedPolicies}
        onSelectionChange={setSelectedPolicies}
        onRowClick={(row) => navigate(`/dashboard/policies/${row._id}`)}
      />
    </div>
  );
};

// Claims Tab Component
const ClaimsTab = ({ searchFilters, onSearch }) => {
  const navigate = useNavigate();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(false);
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
    } catch (err) {
      console.error('Failed to fetch claims:', err);
      setError(err.response?.data?.message || 'Failed to connect to claims registry');
      toast.error('Claims registry temporarily unavailable');
    } finally {
      setLoading(false);
    }
  };

  const claimColumns = [
    { key: 'claimNumber', label: 'Claim Number', sortable: true },
    {
      key: 'policyId', label: 'Policy',
      render: (val) => val?.policyNumber || 'N/A'
    },
    {
      key: 'incidentDate', label: 'Date', sortable: true,
      render: (val) => val ? moment(val).format('MMM D, YYYY') : 'Unknown'
    },
    {
      key: 'status', label: 'Status', sortable: true,
      render: (val) => (
        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tighter ${val === 'approved' ? 'bg-emerald-100 text-emerald-700' :
          val === 'rejected' ? 'bg-rose-100 text-rose-700' :
            val === 'pending' ? 'bg-amber-100 text-amber-700' :
              'bg-slate-100 text-slate-700'
          }`}>
          {val}
        </span>
      )
    },
    {
      key: 'estimatedLoss', label: 'Loss Type',
      render: (_, row) => (
        <div>
          <p className="text-[10px] font-black text-slate-500 uppercase">{row.typeOfLoss || 'General'}</p>
          <p className="text-xs font-bold text-slate-800">ETB {row.estimatedLoss?.toLocaleString() || '0'}</p>
        </div>
      )
    },
    {
      key: 'customerId', label: 'Customer',
      render: (val) => val?.fullName || 'Anonymous'
    },
    {
      key: 'actions', label: 'Actions',
      render: (_, row) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/claims/${row._id}`); }}>
            Manage
          </Button>
        </div>
      )
    }
  ];

  if (error) {
    return (
      <div className="text-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
        <ExclamationTriangleIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500 font-bold mb-4">{error}</p>
        <Button onClick={fetchClaims} variant="outline">Retry Fetch</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdvancedSearch
        onSearch={onSearch}
        filters={searchFilters}
        placeholder="Search claims by number, policy, or customer..."
      />

      <DataTable
        columns={claimColumns}
        data={claims}
        loading={loading}
        onRowClick={(row) => navigate(`/dashboard/claims/${row._id}`)}
      />
    </div>
  );
};

// Reports Tab Component
const ReportsTab = () => {
  const [reports, setReports] = useState([]);
  const [generating, setGenerating] = useState({});

  const availableReports = [
    { id: 'policy_summary', name: 'Policy Summary Report', description: 'Comprehensive overview of all policies' },
    { id: 'claims_report', name: 'Claims Analysis Report', description: 'Detailed claims statistics and trends' },
    { id: 'financial_report', name: 'Financial Performance Report', description: 'Revenue, expenses, and profitability' },
    { id: 'agent_performance', name: 'Agent Performance Report', description: 'Sales performance and commission analysis' },
    { id: 'customer_analytics', name: 'Customer Analytics Report', description: 'Customer behavior and segmentation' },
    { id: 'risk_assessment', name: 'Risk Assessment Report', description: 'Portfolio risk analysis and recommendations' }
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
    <div className="space-y-6">
      <Card className="p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Generate Reports</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {availableReports.map((report) => (
            <div key={report.id} className="p-4 border rounded-lg">
              <h4 className="font-medium text-gray-900">{report.name}</h4>
              <p className="text-sm text-gray-600 mt-1">{report.description}</p>
              <div className="flex gap-2 mt-3">
                <Button
                  size="sm"
                  onClick={() => generateReport(report.id, 'excel')}
                  disabled={generating[report.id]}
                >
                  {generating[report.id] && generating[report.id] ? 'Generating...' : 'Excel'}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => generateReport(report.id, 'pdf')}
                  disabled={generating[report.id]}
                >
                  PDF
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {reports.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Reports</h3>
          <div className="space-y-3">
            {reports.map((report) => (
              <div key={report.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{report.name}</p>
                  <p className="text-sm text-gray-500">
                    Generated {moment(report.generatedAt).fromNow()} • {report.format.toUpperCase()}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = report.blobUrl;
                    link.download = `${report.name.replace(/ /g, '_')}.${report.format === 'excel' ? 'xlsx' : 'pdf'}`;
                    link.click();
                  }}
                >
                  Download Again
                </Button>
              </div>
            ))}
          </div>
        </Card>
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
    <div className="space-y-6">
      {/* System Health */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-full ${systemHealth.status === 'healthy' ? 'bg-green-100 text-green-600' :
              systemHealth.status === 'warning' ? 'bg-yellow-100 text-yellow-600' :
                'bg-red-100 text-red-600'
              }`}>
              <ShieldCheckIcon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">System Status</p>
              <p className="text-lg font-bold text-gray-900 capitalize">{systemHealth.status || 'Unknown'}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-blue-100 text-blue-600">
              <ClockIcon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Uptime</p>
              <p className="text-lg font-bold text-gray-900">{systemHealth.uptime || 'N/A'}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-purple-100 text-purple-600">
              <DevicePhoneMobileIcon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Active Users</p>
              <p className="text-lg font-bold text-gray-900">{systemMetrics.activeUsers || 0}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Global Configuration */}
      <Card className="p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
          <Cog6ToothIcon className="h-5 w-5 text-gray-400" />
          Portal Configuration & Control
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div>
              <label className="flex items-center justify-between group cursor-pointer p-3 rounded-lg border border-gray-100 hover:bg-slate-50 transition-colors">
                <div>
                  <p className="text-sm font-bold text-gray-900">Maintenance Mode</p>
                  <p className="text-xs text-gray-500">Temporarily disable public access and login.</p>
                </div>
                <input
                  type="checkbox"
                  checked={config.maintenance_mode}
                  onChange={(e) => handleConfigChange('maintenance_mode', e.target.checked)}
                  className="h-5 w-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
                />
              </label>
            </div>
            <div>
              <label className="flex items-center justify-between group cursor-pointer p-3 rounded-lg border border-gray-100 hover:bg-slate-50 transition-colors">
                <div>
                  <p className="text-sm font-bold text-gray-900">Self-Registration</p>
                  <p className="text-xs text-gray-500">Allow new customers to create accounts.</p>
                </div>
                <input
                  type="checkbox"
                  checked={config.self_registration}
                  onChange={(e) => handleConfigChange('self_registration', e.target.checked)}
                  className="h-5 w-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
                />
              </label>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Support Contact Email</label>
              <input
                type="email"
                value={config.support_email}
                onChange={(e) => setConfig(prev => ({ ...prev, support_email: e.target.value }))}
                className="w-full p-2 border rounded font-medium text-sm focus:ring-2 focus:ring-primary-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Emergency Hotline</label>
              <input
                type="text"
                value={config.emergency_hotline}
                onChange={(e) => setConfig(prev => ({ ...prev, emergency_hotline: e.target.value }))}
                className="w-full p-2 border rounded font-medium text-sm focus:ring-2 focus:ring-primary-500 outline-none"
              />
            </div>
            <div className="pt-2">
              <Button
                size="sm"
                className="w-full shadow-md"
                onClick={() => {
                  handleConfigChange('support_email', config.support_email);
                  handleConfigChange('emergency_hotline', config.emergency_hotline);
                }}
              >
                Propagate Settings
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Database Performance</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Connection Pool</span>
              <span className="font-medium">{systemMetrics.dbConnections || 0} active</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Query Response Time</span>
              <span className="font-medium">{systemMetrics.avgQueryTime || 0}ms</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Cache Hit Rate</span>
              <span className="font-medium">{systemMetrics.cacheHitRate || 0}%</span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">API Performance</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Average Response Time</span>
              <span className="font-medium">{systemMetrics.avgResponseTime || 0}ms</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Requests per Minute</span>
              <span className="font-medium">{systemMetrics.requestsPerMinute || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Error Rate</span>
              <span className="font-medium">{systemMetrics.errorRate || 0}%</span>
            </div>
          </div>
        </Card>
      </div>

      {/* System Actions */}
      <Card className="p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">System Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Button
            variant="outline"
            className="flex flex-col items-center gap-2 h-20 hover:bg-slate-50"
            onClick={() => handleSystemAction('clear-cache')}
          >
            <ArrowPathIcon className="h-5 w-5 text-blue-600" />
            <span className="text-sm">Clear Cache</span>
          </Button>
          <Button
            variant="outline"
            className="flex flex-col items-center gap-2 h-20 hover:bg-slate-50"
            onClick={() => handleSystemAction('run-diagnostics')}
          >
            <ChartBarIcon className="h-5 w-5 text-green-600" />
            <span className="text-sm">Run Diagnostics</span>
          </Button>
          <Button
            variant="outline"
            className="flex flex-col items-center gap-2 h-20 hover:bg-slate-50"
            onClick={() => handleSystemAction('security-scan')}
          >
            <ShieldCheckIcon className="h-5 w-5 text-red-600" />
            <span className="text-sm">Security Scan</span>
          </Button>
          <Button
            variant="outline"
            className="flex flex-col items-center gap-2 h-20 hover:bg-slate-50"
            onClick={() => handleSystemAction('backup')}
          >
            <Cog6ToothIcon className="h-5 w-5 text-purple-600" />
            <span className="text-sm">Daily Backup</span>
          </Button>
        </div>
      </Card>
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
    <div className="space-y-6">
      {/* Predictive Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Revenue Forecast</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Next Month Prediction</span>
              <span className="font-bold text-green-600">$68,500</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Quarterly Projection</span>
              <span className="font-bold text-blue-600">$245,000</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Annual Forecast</span>
              <span className="font-bold text-purple-600">$1,250,000</span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Risk Assessment</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Portfolio Risk Score</span>
              <span className="font-bold text-yellow-600">Medium (6.2/10)</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Claims Frequency Trend</span>
              <span className="font-bold text-green-600">Decreasing</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Market Volatility</span>
              <span className="font-bold text-red-600">High</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Customer Segmentation */}
      <Card className="p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Customer Segmentation</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">2,345</div>
            <div className="text-sm text-gray-600">High-Value Customers</div>
            <div className="text-xs text-gray-500 mt-1">Premium &gt; $5,000</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">4,567</div>
            <div className="text-sm text-gray-600">Regular Customers</div>
            <div className="text-xs text-gray-500 mt-1">Premium $1,000 - $5,000</div>
          </div>
          <div className="text-center p-4 bg-yellow-50 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600">1,890</div>
            <div className="text-sm text-gray-600">New Customers</div>
            <div className="text-xs text-gray-500 mt-1">Joined &lt; 6 months</div>
          </div>
          <div className="text-center p-4 bg-red-50 rounded-lg">
            <div className="text-2xl font-bold text-red-600">678</div>
            <div className="text-sm text-gray-600">At-Risk Customers</div>
            <div className="text-xs text-gray-500 mt-1">Low engagement</div>
          </div>
        </div>
      </Card>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Agent Performance</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Average Conversion Rate</span>
              <span className="font-medium">24.5%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Top Agent Sales</span>
              <span className="font-medium">$45,230</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">New Agent Acquisition</span>
              <span className="font-medium">12 this month</span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Claims Efficiency</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Average Processing Time</span>
              <span className="font-medium">4.2 days</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">First Call Resolution</span>
              <span className="font-medium">78.5%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Customer Satisfaction</span>
              <span className="font-medium">4.6/5</span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Digital Engagement</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Mobile App Usage</span>
              <span className="font-medium">68.4%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Online Policy Purchases</span>
              <span className="font-medium">42.1%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Self-Service Adoption</span>
              <span className="font-medium">55.7%</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

// Real-time Monitoring Component
const RealTimeMonitor = () => {
  const [realTimeData, setRealTimeData] = useState({
    activeUsers: 0,
    currentRequests: 0,
    systemLoad: 0,
    errorRate: 0
  });

  useEffect(() => {
    // Simulate real-time updates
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
    <Card className="p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Real-time System Monitor</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">{realTimeData.activeUsers}</div>
          <div className="text-sm text-gray-600">Active Users</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">{realTimeData.currentRequests}</div>
          <div className="text-sm text-gray-600">Current Requests</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-yellow-600">{realTimeData.systemLoad}%</div>
          <div className="text-sm text-gray-600">System Load</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-red-600">{realTimeData.errorRate}%</div>
          <div className="text-sm text-gray-600">Error Rate</div>
        </div>
      </div>
      <div className="mt-4 text-xs text-gray-500">
        Last updated: {moment().format('HH:mm:ss')}
      </div>
    </Card>
  );
};

// AI Insights Component
const AIInsights = () => {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAIInsights();
  }, []);

  const fetchAIInsights = async () => {
    try {
      setLoading(true);
      // Simulate AI insights generation
      const mockInsights = [
        {
          id: 1,
          type: 'prediction',
          title: 'Claims Surge Prediction',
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
          title: 'Market Expansion',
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
    <Card className="p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4">AI-Powered Insights</h3>
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <div className="space-y-4">
          {insights.map((insight) => (
            <div key={insight.id} className="border rounded-lg p-4">
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-medium text-gray-900">{insight.title}</h4>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${insight.impact === 'high' ? 'bg-red-100 text-red-800' :
                    insight.impact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                    {insight.impact} impact
                  </span>
                  <span className="text-xs text-gray-500">{insight.confidence}% confidence</span>
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-3">{insight.description}</p>
              <div className="bg-blue-50 p-3 rounded">
                <p className="text-sm font-medium text-blue-900">Recommendation:</p>
                <p className="text-sm text-blue-800">{insight.recommendation}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

// Compliance Dashboard Component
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
      // Mock data for demonstration
      setComplianceData({
        regulatoryFilings: [
          { id: 1, type: 'Financial Report', status: 'completed', dueDate: '2024-02-15', submittedDate: '2024-02-10' },
          { id: 2, type: 'Claims Data', status: 'pending', dueDate: '2024-02-28', submittedDate: null },
          { id: 3, type: 'Risk Assessment', status: 'overdue', dueDate: '2024-01-31', submittedDate: null }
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
          { id: 2, description: 'Data Privacy Audit', dueDate: '2024-04-15', daysLeft: 30 },
          { id: 3, description: 'Financial Statement Review', dueDate: '2024-05-01', daysLeft: 46 }
        ]
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Compliance Score */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">Compliance Score</h3>
          <div className="text-3xl font-bold text-green-600">{complianceData.complianceScore}%</div>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-green-600 h-3 rounded-full"
            style={{ width: `${complianceData.complianceScore}%` }}
          ></div>
        </div>
        <p className="text-sm text-gray-600 mt-2">Overall compliance rating based on regulatory requirements</p>
      </Card>

      {/* Regulatory Filings */}
      <Card className="p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Regulatory Filings</h3>
        <div className="space-y-3">
          {complianceData.regulatoryFilings.map((filing) => (
            <div key={filing.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">{filing.type}</p>
                <p className="text-sm text-gray-600">Due: {moment(filing.dueDate).format('MMM D, YYYY')}</p>
              </div>
              <div className="text-right">
                <span className={`px-2 py-1 rounded text-xs font-bold ${filing.status === 'completed' ? 'bg-green-100 text-green-800' :
                  filing.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                  {filing.status}
                </span>
                {filing.submittedDate && (
                  <p className="text-xs text-gray-500 mt-1">
                    Submitted: {moment(filing.submittedDate).format('MMM D, YYYY')}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Upcoming Deadlines */}
      <Card className="p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Upcoming Deadlines</h3>
        <div className="space-y-3">
          {complianceData.upcomingDeadlines.map((deadline) => (
            <div key={deadline.id} className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium text-gray-900">{deadline.description}</p>
                <p className="text-sm text-gray-600">Due: {moment(deadline.dueDate).format('MMM D, YYYY')}</p>
              </div>
              <div className="text-right">
                <span className={`px-2 py-1 rounded text-xs font-bold ${deadline.daysLeft <= 7 ? 'bg-red-100 text-red-800' :
                  deadline.daysLeft <= 14 ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                  {deadline.daysLeft} days left
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Audit Status */}
      <Card className="p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Audit Status</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-sm text-gray-600">Last Audit</div>
            <div className="font-medium">{moment(complianceData.auditStatus?.lastAudit).format('MMM D, YYYY')}</div>
          </div>
          <div className="text-center">
            <div className="text-sm text-gray-600">Next Audit</div>
            <div className="font-medium">{moment(complianceData.auditStatus?.nextAudit).format('MMM D, YYYY')}</div>
          </div>
          <div className="text-center">
            <div className="text-sm text-gray-600">Status</div>
            <span className={`px-2 py-1 rounded text-xs font-bold ${complianceData.auditStatus?.status === 'compliant' ? 'bg-green-100 text-green-800' :
              'bg-yellow-100 text-yellow-800'
              }`}>
              {complianceData.auditStatus?.status}
            </span>
          </div>
        </div>
        {complianceData.auditStatus?.findings > 0 && (
          <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
            <p className="text-sm text-yellow-800">
              {complianceData.auditStatus.findings} findings require attention
            </p>
          </div>
        )}
      </Card>
    </div>
  );
};

// Enhanced Analytics Tab Component
const EnhancedAnalyticsTab = ({ data, timeRange, onTimeRangeChange }) => {
  const [selectedView, setSelectedView] = useState('overview');

  const views = [
    { id: 'overview', name: 'Overview', component: () => <DashboardAnalytics data={data} timeRange={timeRange} /> },
    { id: 'advanced', name: 'Advanced Analytics', component: () => <AdvancedAnalytics data={data} timeRange={timeRange} /> },
    { id: 'realtime', name: 'Real-time Monitor', component: RealTimeMonitor },
    { id: 'ai-insights', name: 'AI Insights', component: AIInsights },
    { id: 'compliance', name: 'Compliance', component: ComplianceDashboard }
  ];

  const SelectedComponent = views.find(view => view.id === selectedView)?.component;

  return (
    <div className="space-y-6">
      {/* View Selector */}
      <Card className="p-4">
        <div className="flex flex-wrap gap-2">
          {views.map((view) => (
            <button
              key={view.id}
              onClick={() => setSelectedView(view.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedView === view.id
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
            >
              {view.name}
            </button>
          ))}
        </div>
      </Card>

      {/* Time Range Selector */}
      <Card className="p-4">
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-gray-700">Time Range:</span>
          <select
            value={timeRange}
            onChange={(e) => onTimeRangeChange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="1h">Last Hour</option>
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
        </div>
      </Card>

      {/* Selected View Content */}
      <div className="animate-fade-in">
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
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <Button variant="outline" size="sm" onClick={() => setShowFullAudit(false)}>
            &larr; Back to Financial Overview
          </Button>
          <h3 className="text-xl font-black text-gray-900">Comprehensive Audit Trail</h3>
        </div>
        <FinancialManager />
      </div>
    );
  }

  if (loading) return <LoadingSpinner message="Generating current report..." />;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 bg-gradient-to-br from-emerald-600 to-teal-700 text-white border-none shadow-xl">
          <p className="text-emerald-100 text-[10px] font-black uppercase tracking-widest mb-1">Total Revenue (MTD)</p>
          <h3 className="text-3xl font-black">ETB {reportData.totalRevenue.toLocaleString()}</h3>
          <div className="mt-4 flex items-center gap-2 text-xs text-emerald-100 bg-white/10 w-fit px-2 py-1 rounded-full">
            <ArrowTrendingUpIcon className="h-3 w-3" />
            Live tracking enabled
          </div>
        </Card>
        <Card className="p-6 shadow-md border-gray-100">
          <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">Total Claims Paid</p>
          <h3 className="text-3xl font-black text-rose-600">ETB {reportData.paidClaims.toLocaleString()}</h3>
          <p className="text-xs text-gray-500 mt-2 italic text-rose-500">Traceable in audit logs</p>
        </Card>
        <Card className="p-6 shadow-md border-gray-100">
          <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">Agent Commissions</p>
          <h3 className="text-3xl font-black text-indigo-600">ETB {reportData.paidCommissions.toLocaleString()}</h3>
          <p className="text-xs text-gray-500 mt-2">Disbursed to active agents</p>
        </Card>
      </div>

      <Card className="p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
          <ClockIcon className="h-5 w-5 text-gray-400" />
          Financial Management Logs
        </h3>
        <div className="space-y-4">
          {reportData.recentActivity.length > 0 ? reportData.recentActivity.map((act) => (
            <div key={act.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-emerald-200 transition-colors">
              <div className="flex items-center gap-4">
                <div className={`h-10 w-10 rounded-full flex items-center justify-center shadow-sm ${act.type === 'claim' ? 'bg-rose-50 text-rose-600' :
                  act.type === 'commission' ? 'bg-indigo-50 text-indigo-600' :
                    'bg-emerald-50 text-emerald-600'
                  }`}>
                  <CurrencyDollarIcon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold text-gray-900">{act.action}</p>
                  <p className="text-xs text-gray-500">
                    To <span className="font-bold text-gray-700">{act.recipient}</span> •
                    Processed by <span className="font-bold text-gray-700">{act.manager}</span>
                  </p>
                  {act.reference && <p className="text-[10px] font-mono text-gray-400 mt-0.5">Ref: {act.reference}</p>}
                </div>
              </div>
              <div className="text-right">
                <p className={`font-black ${act.type === 'premium' ? 'text-emerald-700' : 'text-slate-700'}`}>
                  {act.type === 'premium' ? '+' : '-'} ETB {act.amount.toLocaleString()}
                </p>
                <p className="text-[10px] text-gray-400 font-bold uppercase">{moment(act.date).format('MMM D, HH:mm')}</p>
              </div>
            </div>
          )) : (
            <div className="py-12 text-center text-gray-400 italic font-medium">No recent financial logs found in current cycle</div>
          )}
        </div>
        <div className="mt-8 pt-6 border-t text-center">
          <Button variant="outline" size="sm" onClick={() => setShowFullAudit(true)}>
            View Full Audit Trail & Ledger
          </Button>
        </div>
      </Card>
    </div>
  );
};

export { AdvancedAnalytics, RealTimeMonitor, AIInsights, ComplianceDashboard };

export default AdminDashboard;