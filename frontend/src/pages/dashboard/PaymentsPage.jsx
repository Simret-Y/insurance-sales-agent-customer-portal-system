import React, { useState, useEffect } from "react";
import api from "../../services/api";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import moment from "moment";
import { Link } from "react-router-dom";
import { ArrowDownTrayIcon, FunnelIcon, ExclamationTriangleIcon } from "@heroicons/react/24/outline";

const PaymentsPage = () => {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");

    const [unpaidPolicies, setUnpaidPolicies] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [historyRes, upcomingRes] = await Promise.all([
                    api.get("/payments/my-history"),
                    api.get("/payments/upcoming")
                ]);
                setPayments(historyRes.data.payments);
                setUnpaidPolicies(upcomingRes.data.payments);
            } catch (error) {
                console.error("Failed to fetch payment data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const filteredPayments = filter === "all" ? payments : payments.filter(p => p.status === filter);

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 font-heading">Financials</h1>
                    <p className="text-gray-500">Track your premiums and billing history.</p>
                </div>
                <div className="flex space-x-2 mt-4 sm:mt-0">
                    <Button variant="secondary" onClick={() => window.print()}>
                        <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
                        Export
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {unpaidPolicies.length > 0 && (
                    <Card title="Unpaid Premiums" className="border-l-4 border-l-yellow-400">
                        <div className="p-4 space-y-4">
                            {unpaidPolicies.map((p, idx) => (
                                <div key={idx} className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg border border-yellow-100">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-yellow-100 rounded-full">
                                            <ExclamationTriangleIcon className="h-5 w-5 text-yellow-600" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">{p.productName || p.policyNumber}</p>
                                            <p className="text-xs text-gray-500 font-mono">{p.policyNumber}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div className="text-right">
                                            <p className="text-sm font-bold text-gray-900">ETB {p.amount?.toLocaleString()}</p>
                                            <p className="text-[10px] text-yellow-700 uppercase font-bold">Due {moment(p.dueDate).format("MMM D")}</p>
                                        </div>
                                        <Link to={`/dashboard/policies/${p.policyId || p._id}`}>
                                            <Button size="sm" className="bg-yellow-600 hover:bg-yellow-700">Pay Now</Button>
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                )}

                <Card className="p-0 overflow-hidden">
                    <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                        <h3 className="font-bold text-gray-900">Transaction History</h3>
                        <div className="flex items-center space-x-4">
                            <FunnelIcon className="h-5 w-5 text-gray-400" />
                            <select
                                className="border-none text-sm text-gray-600 focus:ring-0 bg-transparent outline-none cursor-pointer"
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                            >
                                <option value="all">All Transactions</option>
                                <option value="completed">Completed</option>
                                <option value="pending">Pending</option>
                                <option value="failed">Failed</option>
                            </select>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Transaction ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Description</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Method</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Amount (ETB)</th>
                                    <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Receipt</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredPayments.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="px-6 py-8 text-center text-gray-400 italic">No transactions found.</td>
                                    </tr>
                                ) : (
                                    filteredPayments.map((payment) => (
                                        <tr key={payment._id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-600">
                                                {payment.transactionId}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {moment(payment.paymentDate).format("MMM D, YYYY HH:mm")}
                                            </td>
                                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                {payment.description}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                                                {typeof payment.paymentMethod === 'string'
                                                    ? payment.paymentMethod?.replace("_", " ")
                                                    : (payment.paymentMethod?.provider || payment.paymentMethod?.type?.replace("_", " ") || "N/A")}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                                                ETB {payment.amount?.toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center text-sm">
                                                <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full 
                                                ${payment.status === 'completed' ? 'bg-green-100 text-green-800' :
                                                        payment.status === 'processing' ? 'bg-blue-100 text-blue-800 animate-pulse' :
                                                            payment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                                                    {payment.status === 'processing' ? 'Under Review' : payment.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center text-sm">
                                                {payment.status === 'completed' ? (
                                                    <button
                                                        onClick={() => window.open(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/documents/receipt/${payment._id}?token=${localStorage.getItem('token')}`, '_blank')}
                                                        className="text-primary-600 hover:text-primary-800 transition-colors tooltip"
                                                        title="Download Receipt"
                                                    >
                                                        <ArrowDownTrayIcon className="h-5 w-5" />
                                                    </button>
                                                ) : (
                                                    <span className="text-gray-300">-</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default PaymentsPage;
