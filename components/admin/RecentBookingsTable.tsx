'use client';

import Link from 'next/link';

interface Booking {
    id: number;
    status: string;
    total_price: number;
    created_at: string;
    customer_name: string;
    customer_phone: string;
    service_name: string;
    provider_id: number;
    provider_name: string;
}

export default function RecentBookingsTable({ bookings }: { bookings: Booking[] }) {
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed': return 'bg-green-100 text-green-700 border-green-200';
            case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
            case 'cancelled': return 'bg-red-100 text-red-700 border-red-200';
            default: return 'bg-gray-100 text-gray-700 border-gray-200';
        }
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-800">Recent Bookings</h2>
                <button className="text-sm text-brand-primary font-medium hover:underline">View All</button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="bg-gray-50/50">
                            <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">ID</th>
                            <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Customer</th>
                            <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Service</th>
                            <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Provider</th>
                            <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                            <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {bookings.map((booking) => (
                            <tr key={booking.id} className="hover:bg-gray-50/50 transition-colors">
                                <td className="py-4 px-6 text-sm font-medium text-gray-900">#{booking.id}</td>
                                <td className="py-4 px-6 text-sm text-gray-600">
                                    <div className="flex items-center gap-3 group cursor-default">
                                        <div className="w-8 h-8 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center text-xs font-bold">
                                            {booking.customer_name.charAt(0)}
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="font-medium">{booking.customer_name}</span>
                                            <span className="text-xs text-gray-400 group-hover:text-brand-primary transition-colors">
                                                📞 {booking.customer_phone}
                                            </span>
                                        </div>
                                    </div>
                                </td>
                                <td className="py-4 px-6 text-sm text-gray-600">{booking.service_name}</td>
                                <td className="py-4 px-6 text-sm">
                                    <Link
                                        href={`/provider/${booking.provider_id}`}
                                        className="flex items-center gap-3 text-gray-600 hover:text-brand-primary transition-colors group"
                                    >
                                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold group-hover:bg-brand-primary group-hover:text-white transition-colors">
                                            {booking.provider_name.charAt(0)}
                                        </div>
                                        <span className="group-hover:underline">{booking.provider_name}</span>
                                    </Link>
                                </td>
                                <td className="py-4 px-6">
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(booking.status)}`}>
                                        {booking.status}
                                    </span>
                                </td>
                                <td className="py-4 px-6 text-sm font-bold text-gray-900">৳{booking.total_price}</td>
                                <td className="py-4 px-6 text-sm text-gray-500">{new Date(booking.created_at).toLocaleDateString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
