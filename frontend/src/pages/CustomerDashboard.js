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
    QuestionMarkCircleIcon
} from "@heroicons/react/24/outline";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import PolicyCard from "../../components/features/PolicyCard";
import { toast } from "react-toastify";
import moment from "moment";
import { useAuth } from "../../context/AuthContext";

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
        quickActions: []
    });
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const [statsRes, policiesRes, paymentsRes, claimsRes] = await Promise.all([
                api.get("/customer/dashboard/stats"),
                api.get("/policies/my-policies?limit=4"),
                api.get("/payments/upcoming"),
                api.get("/claims/my-claims?limit=3")
            ]);

            setDashboardData({
                stats: statsRes.data.stats || {},
                recentPolicies: policiesRes.data.policies || [],
                upcomingPayments: paymentsRes.data.payments || [],
                claimsHistory: claimsRes.data.claims || [],
                recommendations: statsRes.data.recommendations || [],
                alerts: statsRes.data.alerts || [],
                quickActions: statsRes.data.quickActions || [
                    { id: 1, title: 'File Claim', icon: 'document', link: '/dashboard/claims/new', color: 'blue' },
                    { id: 2, title: 'Make Payment', icon: 'currency', link: '/dashboard/payments', color: 'green' },
                    { id: 3, title: 'Contact Agent', icon: 'chat', link: '/dashboard/support', color: 'purple' },
                    { id: 4, title: 'View Documents', icon: 'folder', link: '/dashboard/documents', color: 'orange' }
                ]
            });
        } catch (error) {
            console.error("Failed to fetch dashboard data", error);
            toast.error("Unable to load your dashboard");

            // Fallback data
            setDashboardData({
                stats: {
                    totalPolicies: 3,
                    activePolicies: 2,
                    pendingClaims: 1,
                    totalCoverage: 2500000,
                    premiumDue: 45000,
                    daysToRenewal: 45,
                    claimSuccessRate: 85,
                    savings: 15000
                },
                recentPolicies: [
                    { _id: '1', productName: 'Comprehensive Motor', status: 'active', expiryDate: moment().add(6, 'months'), premiumBreakdown: { totalPayable: 35000 } },
                    { _id: '2', productName: 'Home Insurance', status: 'active', expiryDate: moment().add(45, 'days'), premiumBreakdown: { totalPayable: 28000 } },
                    { _id: '3', productName: 'Travel Insurance', status: 'expired', expiryDate: moment().subtract(10, 'days'), premiumBreakdown: { totalPayable: 8500 } }
                ],
                upcomingPayments: [
                    { policyNumber: 'POL-2023-001', amount: 35000, dueDate: moment().add(15, 'days').format('YYYY-MM-DD') },
                    { policyNumber: 'POL-2023-002', amount: 28000, dueDate: moment().add(30, 'days').format('YYYY-MM-DD') }
                ],
                claimsHistory: [
                    { claimNumber: 'CLM-2023-045', status: 'approved', amount: 150000, date: moment().subtract(30, 'days').format('MMM D') },
                    { claimNumber: 'CLM-2023-032', status: 'pending', amount: 75000, date: moment().subtract(10, 'days').format('MMM D') },
                    { claimNumber: 'CLM-2023-028', status: 'rejected', amount: 50000, date: moment().subtract(60, 'days').format('MMM D') }
                ],
                recommendations: [
                    { id: 1, type: 'coverage_gap', title: 'Add Life Coverage', description: 'Protect your family\'s future', icon: 'heart' },
                    { id: 2, type: 'savings', title: 'Bundle & Save', description: 'Save 15% by bundling policies', icon: 'currency' }
                ],
                alerts: [
                    { id: 1, type: 'warning', message: '1 policy expiring in 45 days', link: '/dashboard/policies' },
                    { id: 2, type: 'info', message: 'Claim #CLM-2023-032 is under review', link: '/dashboard/claims' }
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
                            <span className="text-sm font-medium">{dashboardData.stats.totalCoverage ? formatCurrency(dashboardData.stats.totalCoverage) : 'ETB 0'} Total Coverage</span>
                        </div>
                        {dashboardData.stats.savings > 0 && (
                            <div className="flex items-center gap-2 bg-green-50 px-3 py-1.5 rounded-full">
                                <ArrowTrendingUpIcon className="h-4 w-4 text-green-600" />
                                <span className="text-sm font-medium text-green-700">
                                    ETB {dashboardData.stats.savings?.toLocaleString()} Saved
                                </span>
                            </div>
                        )}
                    </div>
                </div>
                <div className="flex gap-3">
                    <Link to="/insurance/auto">
                        <Button className="shadow-lg shadow-primary-500/30 hover:shadow-xl transition-all">
                            <PlusIcon className="h-5 w-5 mr-2" />
                            Get New Coverage
                        </Button>
                    </Link>
                    <Link to="/dashboard/support">
                        <Button variant="outline" className="border-primary-200 hover:bg-primary-50">
                            <QuestionMarkCircleIcon className="h-5 w-5 mr-2" />
                            Help
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Alerts */}
            {dashboardData.alerts.length > 0 && (
                <div className="space-y-2">
                    {dashboardData.alerts.map(alert => (
                        <div key={alert.id} className={`p-4 rounded-lg border-l-4 ${alert.type === 'warning' ? 'bg-yellow-50 border-yellow-500' :
                                alert.type === 'info' ? 'bg-blue-50 border-blue-500' :
                                    'bg-green-50 border-green-500'
                            }`}>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <BellAlertIcon className={`h-5 w-5 ${alert.type === 'warning' ? 'text-yellow-600' :
                                            alert.type === 'info' ? 'text-blue-600' : 'text-green-600'
                                        }`} />
                                    <span className="font-medium">{alert.message}</span>
                                </div>
                                {alert.link && (
                                    <Link to={alert.link} className="text-primary-600 hover:underline font-medium text-sm">
                                        View Details →
                                    </Link>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Total Policies */}
                <Card className="p-6 relative overflow-hidden group hover:border-blue-500 transition-all duration-300 transform hover:-translate-y-1">
                    <div className="absolute top-0 right-0 p-4 opacity-10 text-blue-500">
                        <ShieldCheckIcon className="w-24 h-24 transform translate-x-4 -translate-y-4" />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                                <ShieldCheckIcon className="w-5 h-5" />
                            </div>
                            <span className="text-sm font-bold text-gray-500 uppercase">Total Policies</span>
                        </div>
                        <div className="text-4xl font-extrabold text-gray-900 mt-2">{dashboardData.stats.totalPolicies}</div>
                        <div className="flex items-center gap-2 mt-2">
                            <div className={`px-2 py-1 rounded text-xs font-bold ${dashboardData.stats.activePolicies > 0 ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                }`}>
                                {dashboardData.stats.activePolicies} Active
                            </div>
                            <div className="text-xs text-gray-500">
                                {dashboardData.stats.totalPolicies - dashboardData.stats.activePolicies} Others
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Active Policies */}
                <Card className="p-6 relative overflow-hidden group hover:border-green-500 transition-all duration-300 transform hover:-translate-y-1">
                    <div className="absolute top-0 right-0 p-4 opacity-10 text-green-500">
                        <DocumentCheckIcon className="w-24 h-24 transform translate-x-4 -translate-y-4" />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-lg bg-green-50 text-green-600">
                                <DocumentCheckIcon className="w-5 h-5" />
                            </div>
                            <span className="text-sm font-bold text-gray-500 uppercase">Active</span>
                        </div>
                        <div className="text-4xl font-extrabold text-gray-900 mt-2">{dashboardData.stats.activePolicies}</div>
                        <div className="mt-2">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">Next Renewal</span>
                                <span className="font-bold text-blue-600">{dashboardData.stats.daysToRenewal} days</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                                <div
                                    className="bg-blue-500 h-1.5 rounded-full"
                                    style={{ width: `${(1 - dashboardData.stats.daysToRenewal / 365) * 100}%` }}
                                ></div>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Premium Due */}
                <Card className="p-6 relative overflow-hidden group hover:border-purple-500 transition-all duration-300 transform hover:-translate-y-1">
                    <div className="absolute top-0 right-0 p-4 opacity-10 text-purple-500">
                        <CurrencyDollarIcon className="w-24 h-24 transform translate-x-4 -translate-y-4" />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                                <CurrencyDollarIcon className="w-5 h-5" />
                            </div>
                            <span className="text-sm font-bold text-gray-500 uppercase">Premium Due</span>
                        </div>
                        <div className="text-4xl font-extrabold text-gray-900 mt-2">
                            {dashboardData.stats.premiumDue ? formatCurrency(dashboardData.stats.premiumDue) : 'ETB 0'}
                        </div>
                        {dashboardData.stats.premiumDue > 0 && (
                            <div className="mt-2">
                                <Link to="/dashboard/payments">
                                    <Button size="sm" className="w-full bg-purple-600 hover:bg-purple-700">
                                        Pay Now
                                    </Button>
                                </Link>
                            </div>
                        )}
                    </div>
                </Card>

                {/* Active Claims */}
                <Card className="p-6 relative overflow-hidden group hover:border-orange-500 transition-all duration-300 transform hover:-translate-y-1">
                    <div className="absolute top-0 right-0 p-4 opacity-10 text-orange-500">
                        <ExclamationTriangleIcon className="w-24 h-24 transform translate-x-4 -translate-y-4" />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-lg bg-orange-50 text-orange-600">
                                <ExclamationTriangleIcon className="w-5 h-5" />
                            </div>
                            <span className="text-sm font-bold text-gray-500 uppercase">Active Claims</span>
                        </div>
                        <div className="text-4xl font-extrabold text-gray-900 mt-2">{dashboardData.stats.pendingClaims}</div>
                        <div className="mt-2">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">Success Rate</span>
                                <span className="font-bold text-green-600">{dashboardData.stats.claimSuccessRate}%</span>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Recent Policies & Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Policies */}
                <div className="lg:col-span-2">
                    <Card className="p-6 h-full">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-gray-900">My Policies</h3>
                            <Link to="/dashboard/policies" className="text-primary-600 hover:underline font-medium">
                                View All Policies →
                            </Link>
                        </div>
                        {dashboardData.recentPolicies.length > 0 ? (
                            <div className="space-y-4">
                                {dashboardData.recentPolicies.map(policy => {
                                    const Icon = getPolicyIcon(policy.productName?.toLowerCase());
                                    return (
                                        <div key={policy._id} className="flex items-center justify-between p-4 border rounded-lg hover:border-primary-500 transition-colors">
                                            <div className="flex items-center gap-4">
                                                {(() => {
                                                    const PolicyIcon = getPolicyIcon(policy.lineOfBusiness || policy.productName?.toLowerCase());
                                                    return (
                                                        <div className="p-2 bg-blue-50 rounded-lg">
                                                            <PolicyIcon className="h-6 w-6 text-blue-600" />
                                                        </div>
                                                    );
                                                })()}
                                                <div>
                                                    <h4 className="font-bold text-gray-900">{policy.productName}</h4>
                                                    <div className="flex items-center gap-3 mt-1">
                                                        <span className={`px-2 py-0.5 rounded text-xs font-bold ${policy.status === 'active' ? 'bg-green-100 text-green-800' :
                                                                policy.status === 'expired' ? 'bg-gray-100 text-gray-800' :
                                                                    'bg-yellow-100 text-yellow-800'
                                                            }`}>
                                                            {policy.status}
                                                        </span>
                                                        <span className="text-xs text-gray-500">
                                                            Expires {moment(policy.expiryDate).fromNow()}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="font-bold text-gray-900">
                                                    {formatCurrency(policy.premiumBreakdown?.totalPayable || 0)}
                                                </div>
                                                <Link to={`/dashboard/policies/${policy._id}`} className="text-primary-600 hover:underline text-sm">
                                                    Manage →
                                                </Link>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center py-12 text-gray-500">
                                <ShieldCheckIcon className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                                <p className="text-lg font-medium mb-2">No active policies</p>
                                <p className="text-gray-500 mb-6">Get protected with our comprehensive insurance plans</p>
                                <Link to="/insurance/auto">
                                    <Button>Explore Plans</Button>
                                </Link>
                            </div>
                        )}
                    </Card>
                </div>

                {/* Quick Actions */}
                <div>
                    <Card className="p-6 h-full">
                        <h3 className="text-lg font-bold text-gray-900 mb-6">Quick Actions</h3>
                        <div className="space-y-3">
                            {dashboardData.quickActions.map(action => (
                                <Link
                                    key={action.id}
                                    to={action.link}
                                    className="block p-4 bg-white border border-gray-200 rounded-xl hover:border-primary-500 hover:shadow-md transition-all group"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`p-2 rounded-lg ${action.color === 'blue' ? 'bg-blue-50 text-blue-600' :
                                                action.color === 'green' ? 'bg-green-50 text-green-600' :
                                                    action.color === 'purple' ? 'bg-purple-50 text-purple-600' :
                                                        'bg-orange-50 text-orange-600'
                                            }`}>
                                            {action.icon === 'document' ? <DocumentCheckIcon className="h-5 w-5" /> :
                                                action.icon === 'currency' ? <CurrencyDollarIcon className="h-5 w-5" /> :
                                                    action.icon === 'chat' ? <ChatBubbleLeftRightIcon className="h-5 w-5" /> :
                                                        <ShieldCheckIcon className="h-5 w-5" />}
                                        </div>
                                        <div>
                                            <span className="block font-bold text-gray-800">{action.title}</span>
                                            <span className="block text-xs text-gray-500 mt-1">Click to proceed</span>
                                        </div>
                                        <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                                            <ArrowTrendingUpIcon className="h-4 w-4 text-gray-400" />
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>

                        {/* Recommendations */}
                        {dashboardData.recommendations.length > 0 && (
                            <div className="mt-8 pt-6 border-t">
                                <h4 className="font-bold text-gray-900 mb-4">Recommendations for You</h4>
                                <div className="space-y-3">
                                    {dashboardData.recommendations.map(rec => (
                                        <div key={rec.id} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                                            <div className="flex items-center gap-3">
                                                {rec.icon === 'heart' ? (
                                                    <HeartIcon className="h-5 w-5 text-pink-600" />
                                                ) : (
                                                    <CurrencyDollarIcon className="h-5 w-5 text-green-600" />
                                                )}
                                                <div>
                                                    <p className="font-medium text-gray-900">{rec.title}</p>
                                                    <p className="text-sm text-gray-500">{rec.description}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </Card>
                </div>
            </div>

            {/* Bottom Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Upcoming Payments */}
                <Card className="p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-gray-900">Upcoming Payments</h3>
                        <Link to="/dashboard/payments" className="text-primary-600 hover:underline font-medium">
                            View All
                        </Link>
                    </div>
                    {dashboardData.upcomingPayments.length > 0 ? (
                        <div className="space-y-4">
                            {dashboardData.upcomingPayments.map((payment, index) => (
                                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <CalendarIcon className="h-5 w-5 text-gray-400" />
                                        <div>
                                            <p className="font-medium text-gray-900">{payment.policyNumber}</p>
                                            <p className="text-sm text-gray-500">Due {moment(payment.dueDate).fromNow()}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-bold text-gray-900">{formatCurrency(payment.amount)}</div>
                                        <button className="text-primary-600 hover:underline text-sm font-medium">
                                            Pay Now
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-gray-500">
                            <CurrencyDollarIcon className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                            <p>No upcoming payments</p>
                        </div>
                    )}
                </Card>

                {/* Claims History */}
                <Card className="p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-gray-900">Recent Claims</h3>
                        <Link to="/dashboard/claims" className="text-primary-600 hover:underline font-medium">
                            View All
                        </Link>
                    </div>
                    {dashboardData.claimsHistory.length > 0 ? (
                        <div className="space-y-4">
                            {dashboardData.claimsHistory.map((claim, index) => (
                                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                                    <div>
                                        <p className="font-medium text-gray-900">{claim.claimNumber}</p>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${claim.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                    claim.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                        'bg-red-100 text-red-800'
                                                }`}>
                                                {claim.status}
                                            </span>
                                            <span className="text-xs text-gray-500">{claim.date}</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-bold text-gray-900">{formatCurrency(claim.amount)}</div>
                                        {claim.status === 'pending' && (
                                            <div className="text-xs text-yellow-600 flex items-center gap-1">
                                                <ClockIcon className="h-3 w-3" />
                                                Under Review
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-gray-500">
                            <DocumentCheckIcon className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                            <p>No recent claims</p>
                        </div>
                    )}
                </Card>
            </div>

            {/* Support Section */}
            <Card className="p-8 bg-gradient-to-r from-primary-50 to-blue-50 border border-primary-100">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                    <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Need Assistance?</h3>
                        <p className="text-gray-600 mb-4">Our support team is available 24/7 to help you with any questions or concerns.</p>
                        <div className="flex flex-wrap gap-3">
                            <a href="tel:+251911234567" className="flex items-center gap-2 text-gray-700 hover:text-primary-700">
                                <DevicePhoneMobileIcon className="h-4 w-4" />
                                <span className="font-medium">+251 911 234 567</span>
                            </a>
                            <a href="mailto:support@tsehayinsurance.com" className="flex items-center gap-2 text-gray-700 hover:text-primary-700">
                                <ChatBubbleLeftRightIcon className="h-4 w-4" />
                                <span className="font-medium">support@tsehay.com</span>
                            </a>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <Link to="/dashboard/support/chat">
                            <Button className="bg-primary-600 hover:bg-primary-700">
                                <ChatBubbleLeftRightIcon className="h-5 w-5 mr-2" />
                                Live Chat
                            </Button>
                        </Link>
                        <Link to="/dashboard/support">
                            <Button variant="outline" className="border-primary-200 hover:bg-white">
                                View Help Center
                            </Button>
                        </Link>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default CustomerDashboard;
