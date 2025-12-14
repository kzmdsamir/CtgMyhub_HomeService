'use client';

import { useMemo } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

interface ActivityChartProps {
    bookings: any[];
}

export default function ActivityChart({ bookings }: ActivityChartProps) {

    // Process bookings into monthly data
    const data = useMemo(() => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

        // Initialize map with 0
        const monthlyCounts = new Map<string, number>();
        months.forEach(m => monthlyCounts.set(m, 0));

        bookings.forEach(booking => {
            const date = new Date(booking.date || booking.createdAt); // Use booking date
            if (!isNaN(date.getTime())) {
                const monthIndex = date.getMonth();
                const monthName = months[monthIndex];
                monthlyCounts.set(monthName, (monthlyCounts.get(monthName) || 0) + 1);
            }
        });

        // Convert to array. For "Last 6 months", detailed logic would filter by date.
        // For now, let's show all months or a fixed range logic similar to original mock (Jan-Jul)
        // Or better: Show current year trend.
        // Let's just return all months that have data or standard 12 months.
        return months.map(name => ({
            name,
            bookings: monthlyCounts.get(name) || 0
        }));
    }, [bookings]);
    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-[400px]">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-900">Activity Overview</h3>
                <select className="text-sm border-gray-200 rounded-lg text-gray-500 focus:ring-primary focus:border-primary">
                    <option>Last 6 months</option>
                    <option>Last year</option>
                </select>
            </div>

            <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#007944" stopOpacity={0.1} />
                                <stop offset="95%" stopColor="#007944" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                        <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#6B7280', fontSize: 12 }}
                            dy={10}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#6B7280', fontSize: 12 }}
                        />
                        <Tooltip
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Area
                            type="monotone"
                            dataKey="bookings"
                            stroke="#007944"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorBookings)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
