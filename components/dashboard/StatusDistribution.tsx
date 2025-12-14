'use client';

import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

interface StatusDistributionProps {
    stats: {
        pending: number;
        confirmed: number;
        completed: number;
        cancelled: number;
    };
}

export default function StatusDistribution({ stats }: StatusDistributionProps) {
    const data = [
        { name: 'Pending', value: stats.pending, color: '#FFB400' },
        { name: 'Confirmed', value: stats.confirmed, color: '#0056B3' },
        { name: 'Completed', value: stats.completed, color: '#007944' },
        { name: 'Cancelled', value: stats.cancelled, color: '#EF4444' },
    ];
    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-[400px]">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Booking Status</h3>

            <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart layout="vertical" data={data} margin={{ top: 0, right: 0, left: 40, bottom: 0 }}>
                        <XAxis type="number" hide />
                        <YAxis
                            dataKey="name"
                            type="category"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#6B7280', fontSize: 12 }}
                            width={80}
                        />
                        <Tooltip
                            cursor={{ fill: 'transparent' }}
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={32}>
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
