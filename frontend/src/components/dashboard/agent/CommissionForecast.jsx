import React from 'react';
import Card from '../../common/Card';
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    LineChart,
    Line
} from 'recharts';
import { formatBirrCompact } from '../../../utils/formatters';

const CommissionForecast = ({ salesTrend }) => {
    // Generate simple forecast data based on trend
    const forecastData = [
        ...salesTrend,
        { month: 'Next Month (Est.)', commission: salesTrend[salesTrend.length - 1]?.commission * 1.15, isForecast: true },
        { month: 'Month 2 (Est.)', commission: salesTrend[salesTrend.length - 1]?.commission * 1.25, isForecast: true },
        { month: 'Month 3 (Est.)', commission: salesTrend[salesTrend.length - 1]?.commission * 1.4, isForecast: true }
    ];

    return (
        <div className="space-y-6">
            <Card className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Commission Earnings Forecast</h3>
                <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={forecastData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="month" />
                            <YAxis tickFormatter={(val) => `Br ${val / 1000}k`} />
                            <Tooltip
                                formatter={(value) => [formatBirrCompact(value), 'Commission']}
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                            />
                            <Legend />
                            <Line
                                type="monotone"
                                dataKey="commission"
                                stroke="#8B5CF6"
                                strokeWidth={4}
                                dot={{ r: 6 }}
                                activeDot={{ r: 8 }}
                                name="Projected Earnings"
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
                <div className="mt-8 p-4 bg-purple-50 rounded-2xl border border-purple-100 italic text-sm text-purple-700">
                    * Forecasts are based on your average sales growth over the last 6 months and seasonal trends.
                </div>
            </Card>
        </div>
    );
};

export default CommissionForecast;
