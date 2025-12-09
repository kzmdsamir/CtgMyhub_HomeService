import Link from 'next/link';
import { UnreadBadge } from '@/contexts/UnreadMessagesContext';

interface Booking {
    id: number;
    serviceName: string;
    providerName: string;
    date: string;
    amount: number;
    status: string;
}

interface RecentBookingsListProps {
    bookings: Booking[];
    role: 'consumer' | 'provider' | 'admin';
}

export default function RecentBookingsList({ bookings, role }: RecentBookingsListProps) {
    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'completed':
                return 'text-green-600 bg-green-50';
            case 'confirmed':
                return 'text-blue-600 bg-blue-50';
            case 'pending':
                return 'text-yellow-600 bg-yellow-50';
            case 'cancelled':
                return 'text-red-600 bg-red-50';
            default:
                return 'text-gray-600 bg-gray-50';
        }
    };

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Recent Bookings</h2>
                <Link href="/dashboard/bookings" className="text-sm text-blue-600 hover:text-blue-800">
                    View all
                </Link>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b">
                            <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Service</th>
                            {role !== 'provider' && (
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Provider</th>
                            )}
                            <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Date</th>
                            <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Amount</th>
                            <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Status</th>
                            <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bookings.map((booking) => (
                            <tr key={booking.id} className="border-b hover:bg-gray-50">
                                <td className="py-3 px-4 text-sm">{booking.serviceName}</td>
                                {role !== 'provider' && (
                                    <td className="py-3 px-4 text-sm">{booking.providerName}</td>
                                )}
                                <td className="py-3 px-4 text-sm">{booking.date}</td>
                                <td className="py-3 px-4 text-sm">৳{booking.amount}</td>
                                <td className="py-3 px-4">
                                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(booking.status)}`}>
                                        {booking.status}
                                    </span>
                                </td>
                                <td className="py-3 px-4">
                                    <div className="flex items-center gap-2">
                                        <Link
                                            href={`/booking/${booking.id}`}
                                            className="text-xs text-gray-600 hover:text-gray-800 font-medium"
                                        >
                                            View
                                        </Link>
                                        <Link
                                            href={`/dashboard/messages?booking=${booking.id}`}
                                            className="text-xs text-blue-600 hover:text-blue-800 font-medium relative inline-flex items-center"
                                        >
                                            Message
                                            <UnreadBadge bookingId={booking.id} className="ml-1" />
                                        </Link>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
