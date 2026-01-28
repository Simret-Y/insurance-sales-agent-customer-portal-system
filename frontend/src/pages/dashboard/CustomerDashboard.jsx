import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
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
  ArrowRightIcon
} from "@heroicons/react/24/outline";
import {
  LineChart, Line, PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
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
import {
  SparklesIcon,
  GiftIcon,
  UserGroupIcon,
  ArrowPathIcon,
  ArchiveBoxIcon
} from "@heroicons/react/24/outline";

const CustomerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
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

      console.log('[CustomerDashboard] API Responses:', {
        stats: statsRes.data,
        policies: policiesRes.data,
        payments: paymentsRes.data,
        claims: claimsRes.data
      });

      setDashboardData({
        stats: statsRes.data.stats || {},
        recentPolicies: policiesRes.data.policies || [],
        upcomingPayments: paymentsRes.data.payments || [],
        claimsHistory: claimsRes.data.claims || [],
        recommendations: statsRes.data.recommendations || [],
        alerts: statsRes.data.alerts || [],
        quickActions: statsRes.data.stats?.quickActions || [
          { id: 1, title: 'File Claim', icon: 'document', link: '/dashboard/claims/new', color: 'blue' },
          { id: 2, title: 'Make Payment', icon: 'currency', link: '/dashboard/payments', color: 'green' },
          { id: 3, title: 'Contact Agent', icon: 'chat', link: '/dashboard/support', color: 'purple' },
          { id: 4, title: 'Loyalty Rewards', icon: 'gift', link: '/dashboard/rewards', color: 'pink' }
        ],
        loyalty: loyaltyRes.data.loyalty || { points: 0, tier: 'bronze' }
      });

      console.log('[CustomerDashboard] Setting dashboard data:', {
        stats: statsRes.data.stats,
        policiesCount: policiesRes.data.policies?.length,
        recentPolicies: policiesRes.data.policies
      });
    } catch (error) {
      console.error("Failed to fetch dashboard data", error);
      toast.error("Unable to load your dashboard");

      // No fallback data - show zero/empty if API fails to provide data
      setDashboardData({
        stats: {
          totalPolicies: 0,
          activePolicies: 0,
          pendingClaims: 0,
          totalCoverage: 0,
          premiumDue: 0,
          daysToRenewal: 0,
          claimSuccessRate: 0,
          savings: 0
        },
        recentPolicies: [],
        upcomingPayments: [],
        claimsHistory: [],
        recommendations: [],
        alerts: [],
        quickActions: [
          { id: 1, title: 'File Claim', icon: 'document', link: '/dashboard/claims/new', color: 'blue' },
          { id: 2, title: 'Make Payment', icon: 'currency', link: '/dashboard/payments', color: 'green' },
          { id: 3, title: 'Contact Agent', icon: 'chat', link: '/dashboard/support', color: 'purple' },
          { id: 4, title: 'View Documents', icon: 'folder', link: '/dashboard/documents', color: 'orange' }
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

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
    return <LoadingSpinner message="Loading your dashboard..." />;
  }

  return (
    <div className="space-y-8 font-sans animate-fade-in">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-gradient-to-r from-primary-50 to-blue-50 p-8 rounded-3xl border border-primary-100">
        <div className="flex-1">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 font-heading">
            Welcome back, {user?.fullName?.split(' ')[0]}! 👋
          </h1>
          <p className="text-gray-600 mt-2 text-lg">Here's an overview of your insurance portfolio and coverage.</p>
          <div className="flex flex-wrap gap-3 mt-4">
            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full shadow-sm">
              <ShieldCheckIcon className="h-4 w-4 text-primary-600" />
              <span className="text-sm font-medium">{dashboardData.stats.totalCoverage ? formatBirrCompact(dashboardData.stats.totalCoverage) : 'Birr 0'} Total Coverage</span>
            </div>
            {dashboardData.stats.savings > 0 && (
              <div className="flex items-center gap-2 bg-green-50 px-3 py-1.5 rounded-full">
                <ArrowTrendingUpIcon className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium text-green-700">
                  {formatBirrCompact(dashboardData.stats.savings)} Saved
                </span>
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-3">
          <Link to="/products">
            <Button className="shadow-lg shadow-primary-500/30 hover:shadow-xl transition-all">
              <PlusIcon className="h-5 w-5 mr-2" />
              Get New Coverage
            </Button>
          </Link>
          <Link to="/faqs">
            <Button variant="outline" className="border-primary-200 hover:bg-primary-50">
              <QuestionMarkCircleIcon className="h-5 w-5 mr-2" />
              Help
            </Button>
          </Link>
        </div>
      </div>

      {/* Primary Navigation Tabs */}
      <div className="flex border-b border-gray-200 overflow-x-auto no-scrollbar scroll-smooth">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-8 py-4 font-bold text-sm whitespace-nowrap transition-all border-b-2 ${activeTab === 'overview' ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('policies')}
          className={`px-8 py-4 font-bold text-sm whitespace-nowrap transition-all border-b-2 flex items-center gap-2 ${activeTab === 'policies' ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
        >
          <ArchiveBoxIcon className="h-4 w-4" />
          My Policies
        </button>
        <button
          onClick={() => setActiveTab('ai_advisor')}
          className={`px-8 py-4 font-bold text-sm whitespace-nowrap transition-all border-b-2 flex items-center gap-2 ${activeTab === 'ai_advisor' ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
        >
          <SparklesIcon className="h-4 w-4" />
          AI Advisor
        </button>
        <button
          onClick={() => setActiveTab('rewards')}
          className={`px-8 py-4 font-bold text-sm whitespace-nowrap transition-all border-b-2 flex items-center gap-2 ${activeTab === 'rewards' ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
        >
          <GiftIcon className="h-4 w-4" />
          Rewards
        </button>
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-8 animate-in fade-in duration-500">
          {/* Alerts */}
          {dashboardData.alerts.length > 0 && (
            <div className="space-y-2">
              {dashboardData.alerts.map(alert => (
                <div key={alert.id} className={`p-4 rounded-lg border-l-4 ${alert.type === 'warning' ? 'bg-yellow-50 border-yellow-500' :
                  alert.type === 'info' ? 'bg-blue-50 border-blue-500' : 'bg-green-50 border-green-500'
                  }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <BellAlertIcon className={`h-5 w-5 ${alert.type === 'warning' ? 'text-yellow-600' :
                        alert.type === 'info' ? 'text-blue-600' : 'text-green-600'
                        }`} />
                      <span className="font-medium text-gray-800">{alert.message}</span>
                    </div>
                    {alert.link && <Link to={alert.link} className="text-primary-600 hover:underline">Details →</Link>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Rewards Payout Card */}
          <Card className="p-8 bg-black text-white overflow-hidden relative border-none shadow-2xl rounded-[2.5rem]">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary-600/20 blur-[100px] rounded-full -mr-32 -mt-32"></div>
            <div className="relative z-10 grid md:grid-cols-3 gap-8 items-center">
              <div className="md:col-span-2">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-primary-500/20 rounded-xl">
                    <GiftIcon className="w-6 h-6 text-primary-400" />
                  </div>
                  <h3 className="text-2xl font-black">Referral Settlements</h3>
                </div>
                {(() => {
                  const pendingCount = (dashboardData.loyalty?.referrals || []).filter(r => r.status === 'policy_purchased').length;
                  const earnings = pendingCount * 100;
                  return (
                    <div className="grid grid-cols-2 gap-8">
                      <div>
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-1">Available for Payout</p>
                        <p className="text-3xl font-black text-emerald-400">ETB {earnings.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-1">Success Count</p>
                        <p className="text-3xl font-black">{pendingCount}</p>
                      </div>
                    </div>
                  );
                })()}
              </div>
              <div className="bg-white/5 border border-white/10 p-6 rounded-[2rem] text-center">
                <p className="text-sm font-bold text-gray-400 mb-4">Min. Payout: ETB 100</p>
                <Button
                  className="w-full bg-primary-600 hover:bg-primary-500 text-white font-black py-4 rounded-2xl shadow-xl shadow-primary-600/20 disabled:grayscale disabled:opacity-50"
                  disabled={((dashboardData.loyalty?.referrals || []).filter(r => r.status === 'policy_purchased').length * 100) < 100}
                  onClick={async () => {
                    try {
                      const res = await api.post('/loyalty/refer/request-payout');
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
                  Disburse Now
                </Button>
              </div>
            </div>
          </Card>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-2 text-gray-500 uppercase text-xs font-bold">
                <ShieldCheckIcon className="h-5 w-5 text-blue-500" />
                Total Policies
              </div>
              <div className="text-3xl font-black">{dashboardData.stats.totalPolicies}</div>
              <div className="text-sm text-gray-500 mt-2">{dashboardData.stats.activePolicies} Active</div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-3 mb-2 text-gray-500 uppercase text-xs font-bold">
                <DocumentCheckIcon className="h-5 w-5 text-green-500" />
                Renewal
              </div>
              <div className="text-3xl font-black">{dashboardData.stats.daysToRenewal} Days</div>
              <div className="text-sm text-gray-500 mt-2">Until next expiry</div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-3 mb-2 text-gray-500 uppercase text-xs font-bold">
                <CurrencyDollarIcon className="h-5 w-5 text-purple-500" />
                Premium Due
              </div>
              <div className="text-3xl font-black">{formatBirrCompact(dashboardData.stats.premiumDue || 0)}</div>
              {dashboardData.stats.premiumDue > 0 && <Link to="/dashboard/payments" className="text-xs text-primary-600 font-bold mt-2">Pay Now →</Link>}
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-3 mb-2 text-gray-500 uppercase text-xs font-bold">
                <ExclamationTriangleIcon className="h-5 w-5 text-orange-500" />
                Active Claims
              </div>
              <div className="text-3xl font-black">{dashboardData.stats.pendingClaims}</div>
              <div className="text-sm text-gray-500 mt-2">{dashboardData.stats.claimSuccessRate}% success rate</div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Card className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold">Recent Policies</h3>
                  <button onClick={() => setActiveTab('policies')} className="text-primary-600 font-bold">View All</button>
                </div>
                <div className="space-y-4">
                  {dashboardData.recentPolicies.map(p => {
                    const PolicyIcon = getPolicyIcon(p.lineOfBusiness || p.policyType);
                    return (
                      <div key={p._id} className="flex justify-between items-center p-4 border rounded-xl hover:bg-gray-50 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-primary-50 rounded-lg">
                            <PolicyIcon className="h-6 w-6 text-primary-600" />
                          </div>
                          <div>
                            <p className="font-bold">{p.productName}</p>
                            <p className="text-xs text-gray-500">{p.policyNumber}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">{formatCurrency(p.premiumBreakdown?.totalPayable || 0)}</p>
                          <Link to={`/dashboard/policies/${p._id}`} className="text-xs text-primary-600">Manage →</Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>

            <Card className="p-6">
              <h3 className="text-xl font-bold mb-6">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-4">
                {dashboardData.quickActions.map(action => (
                  <Link key={action.id} to={action.link} className={`p-4 rounded-2xl border hover:shadow-lg transition-all text-center flex flex-col items-center gap-3 bg-${action.color}-50 border-${action.color}-100 pb-6`}>
                    <div className={`p-3 rounded-xl bg-white text-${action.color}-600 shadow-sm`}>
                      {action.icon === 'gift' ? <GiftIcon className="h-6 w-6" /> : <ShieldCheckIcon className="h-6 w-6" />}
                    </div>
                    <span className="font-bold text-sm text-gray-800">{action.title}</span>
                  </Link>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'ai_advisor' && <AIAdvisor />}

      {activeTab === 'rewards' && (
        <div className="space-y-12 animate-in slide-in-from-bottom duration-500">
          <LoyaltyStatus loyalty={dashboardData.loyalty} />
          <ReferralPortal
            user={user}
            loyalty={dashboardData.loyalty}
            onUpdate={(newLoyalty) => setDashboardData(prev => ({ ...prev, loyalty: newLoyalty }))}
          />
        </div>
      )}

      {activeTab === 'policies' && (
        <div className="space-y-6 animate-in slide-in-from-bottom duration-500">
          <Card className="p-8">
            <h1 className="text-2xl font-black mb-8">My Insurance Portfolio</h1>
            <div className="space-y-6">
              {dashboardData.recentPolicies.map(policy => {
                const PolicyIcon = getPolicyIcon(policy.lineOfBusiness || policy.policyType);
                return (
                  <div key={policy._id} className="flex flex-col md:flex-row justify-between items-center p-6 border-2 border-transparent hover:border-primary-500 rounded-3xl bg-gray-50 transition-all group">
                    <div className="flex items-center gap-6">
                      <div className="p-5 bg-white rounded-2xl shadow-sm group-hover:scale-110 transition-transform">
                        <PolicyIcon className="h-10 w-10 text-primary-600" />
                      </div>
                      <div>
                        <h4 className="text-xl font-black text-gray-900 leading-tight">{policy.productName}</h4>
                        <p className="text-gray-500 font-bold uppercase tracking-wider text-xs mt-1">Ref: {policy.policyNumber}</p>
                        <div className="flex items-center gap-4 mt-3">
                          <span className={`px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest ${policy.status === 'active' ? 'bg-green-500 text-white' :
                              policy.status === 'under_review' ? 'bg-blue-500 text-white' :
                                'bg-yellow-500 text-white'
                            }`}>
                            {policy.status === 'under_review' ? 'Under Review' : policy.status}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-center md:text-right mt-6 md:mt-0">
                      <p className="text-3xl font-black text-gray-900">{formatCurrency(policy.premiumBreakdown?.totalPayable || 0)}</p>
                      <Link to={`/dashboard/policies/${policy._id}`} className="mt-4 px-6 py-2 bg-primary-600 text-white rounded-full font-bold inline-flex items-center gap-2 hover:bg-primary-700 transition-colors">
                        Manage Account <ArrowRightIcon className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default CustomerDashboard;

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

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      {/* Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="Customer Satisfaction"
          value={analyticsData?.metrics?.satisfaction || "94%"}
          change="+2.1%"
          trend="up"
          icon={<HeartIcon className="h-6 w-6" />}
          color="green"
        />
        <KPICard
          title="Policy Retention"
          value={analyticsData?.metrics?.retentionRate || "0%"}
          change={null}
          trend={null}
          icon={<ShieldCheckIcon className="h-6 w-6" />}
          color="blue"
        />
        <KPICard
          title="Claim Processing"
          value={analyticsData?.metrics?.processingTime || "2.3d"}
          change="-0.4d"
          trend="up"
          icon={<ClockIcon className="h-6 w-6" />}
          color="orange"
        />
        <KPICard
          title="Active Customers"
          value={analyticsData?.metrics?.activeCustomers || 0}
          change={null}
          trend={null}
          icon={<DevicePhoneMobileIcon className="h-6 w-6" />}
          color="purple"
        />
      </div>

      {/* Charts and Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trends Chart */}
        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Financial Growth (Revenue)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analyticsData?.charts?.revenueTrend || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10 }}
                  tickFormatter={(tick) => moment(tick).format('MMM D')}
                />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip formatter={(value) => [`ETB ${value.toLocaleString()}`, 'Revenue']} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="value"
                  name="Daily Revenue"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Policy Distribution */}
        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Portfolio composition</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analyticsData?.charts?.policyDistribution || []}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {(analyticsData?.charts?.policyDistribution || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'][index % 5]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Recent Activity Feed */}
      <Card className="p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Activity</h3>
        <div className="space-y-4">
          {analyticsData?.recentActivity?.map((activity, index) => (
            <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
              <div className="flex-shrink-0">
                <div className={`p-2 rounded-full ${activity.type === 'policy_created' ? 'bg-green-100 text-green-600' :
                  activity.type === 'claim_submitted' ? 'bg-orange-100 text-orange-600' :
                    activity.type === 'payment_received' ? 'bg-blue-100 text-blue-600' :
                      'bg-gray-100 text-gray-600'
                  }`}>
                  {activity.type === 'policy_created' && <ShieldCheckIcon className="h-4 w-4" />}
                  {activity.type === 'claim_submitted' && <ExclamationTriangleIcon className="h-4 w-4" />}
                  {activity.type === 'payment_received' && <CurrencyDollarIcon className="h-4 w-4" />}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">{activity.description}</p>
                <p className="text-xs text-gray-500">{moment(activity.timestamp).fromNow()}</p>
              </div>
            </div>
          )) || []}
        </div>
      </Card>
    </div>
  );
};

// KPI Card Component
export const KPICard = ({ title, value, change, trend, icon, color }) => {
  const colorClasses = {
    green: 'text-green-600 bg-green-50',
    blue: 'text-blue-600 bg-blue-50',
    orange: 'text-orange-600 bg-orange-50',
    purple: 'text-purple-600 bg-purple-50',
    red: 'text-red-600 bg-red-50'
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {change && (
            <div className={`flex items-center gap-1 mt-2 text-sm font-medium ${trend === 'up' ? 'text-green-600' : 'text-red-600'
              }`}>
              {trend === 'up' ? (
                <ArrowTrendingUpIcon className="h-4 w-4" />
              ) : (
                <ArrowTrendingDownIcon className="h-4 w-4" />
              )}
              <span>{change}</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-full ${colorClasses[color]}`}>
          {icon}
        </div>
      </div>
    </Card>
  );
};

// Advanced Search and Filter Component
export const AdvancedSearch = ({ onSearch, filters, placeholder = "Search..." }) => {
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
    <Card className="p-6">
      <div className="space-y-4">
        {/* Basic Search */}
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder={placeholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <Button onClick={handleSearch} className="px-6">
            Search
          </Button>
          <Button
            variant="outline"
            onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
          >
            <FilterIcon className="h-5 w-5" />
          </Button>
        </div>

        {/* Advanced Filters */}
        {isAdvancedOpen && (
          <div className="border-t pt-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Date Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
                <div className="space-y-2">
                  <input
                    type="date"
                    onChange={(e) => updateFilter('dateFrom', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                  />
                  <input
                    type="date"
                    onChange={(e) => updateFilter('dateTo', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  onChange={(e) => updateFilter('status', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                  <option value="expired">Expired</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              {/* Amount Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Amount Range</label>
                <div className="space-y-2">
                  <input
                    type="number"
                    placeholder="Min amount"
                    onChange={(e) => updateFilter('minAmount', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                  />
                  <input
                    type="number"
                    placeholder="Max amount"
                    onChange={(e) => updateFilter('maxAmount', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setActiveFilters({});
                  setSearchTerm('');
                }}
              >
                Clear Filters
              </Button>
              <Button onClick={handleSearch}>
                Apply Filters
              </Button>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

// Data Table Component with Sorting, Pagination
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

  const handleRowSelect = (rowId) => {
    if (!selectable) return;

    const newSelection = selectedRows.includes(rowId)
      ? selectedRows.filter(id => id !== rowId)
      : [...selectedRows, rowId];

    onSelectionChange && onSelectionChange(newSelection);
  };

  if (loading) {
    return (
      <Card className="p-6">
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              {selectable && (
                <th className="px-6 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedRows.length === data.length && data.length > 0}
                    onChange={(e) => {
                      if (e.target.checked) {
                        onSelectionChange && onSelectionChange(data.map(row => row.id));
                      } else {
                        onSelectionChange && onSelectionChange([]);
                      }
                    }}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                </th>
              )}
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => column.sortable !== false && handleSort(column.key)}
                >
                  <div className="flex items-center gap-2">
                    {column.label}
                    {column.sortable !== false && (
                      <div className="flex flex-col">
                        <ChevronUpIcon
                          className={`h-3 w-3 ${sortConfig.key === column.key && sortConfig.direction === 'asc'
                            ? 'text-primary-600'
                            : 'text-gray-300'
                            }`}
                        />
                        <ChevronDownIcon
                          className={`h-3 w-3 -mt-1 ${sortConfig.key === column.key && sortConfig.direction === 'desc'
                            ? 'text-primary-600'
                            : 'text-gray-300'
                            }`}
                        />
                      </div>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.map((row, index) => (
              <tr
                key={row.id || index}
                className={`hover:bg-gray-50 ${onRowClick ? 'cursor-pointer' : ''}`}
                onClick={() => onRowClick && onRowClick(row)}
              >
                {selectable && (
                  <td className="px-6 py-4">
                    <input
                      type="checkbox"
                      checked={selectedRows.includes(row.id)}
                      onChange={() => handleRowSelect(row.id)}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                  </td>
                )}
                {columns.map((column) => (
                  <td key={column.key} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {column.render ? column.render(row[column.key], row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && (
        <div className="bg-white px-4 py-3 border-t border-gray-200 sm:px-6">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing {pagination.page} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} results
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page === 1}
                onClick={() => onPageChange && onPageChange(pagination.page - 1)}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page === pagination.totalPages}
                onClick={() => onPageChange && onPageChange(pagination.page + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};

// Import additional icons (these would need to be imported at the top)
const SearchIcon = ({ className }) => <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>;
const FilterIcon = ({ className }) => <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>;
const ChevronUpIcon = ({ className }) => <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg>;
const ChevronDownIcon = ({ className }) => <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>;
const ArrowTrendingDownIcon = ({ className }) => <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.5 17a2 2 0 002-2V5a2 2 0 00-4 0v10a2 2 0 004 0zM3 11a2 2 0 012-2h10a2 2 0 012 2v6a2 2 0 01-4 0V9a2 2 0 00-4 0v8a2 2 0 004 0v-2" /></svg>;

// Colors for charts
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

// Import chart components (these would need to be installed)
// const { ResponsiveContainer, LineChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Line, PieChart, Pie, Cell } = require('recharts');
