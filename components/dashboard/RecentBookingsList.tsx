import Link from 'next/link';

interface Booking {
    id: number;
    serviceName: string;
    providerName: string;
    customerName?: string;
    date: string;
    amount: number;
    status: string;
}

interface RecentBookingsListProps {
    bookings: Booking[];
    role?: 'consumer' | 'provider';
}

export default function RecentBookingsList({ bookings, role = 'consumer' }: RecentBookingsListProps) {
    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'completed': return 'bg-green-100 text-green-700';
            case 'confirmed': return 'bg-blue-100 text-blue-700';
            case 'cancelled': return 'bg-red-100 text-red-700';
            default: return 'bg-yellow-100 text-yellow-700';
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-lg font-bold text-gray-900">Recent Bookings</h3>
                <Link href="/dashboard/bookings" className="text-sm text-primary hover:text-primary/80 font-medium">
                    View all
                </Link>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-gray-500">
                        <tr>
                            <th className="px-6 py-4 font-medium">Service</th>
                            <th className="px-6 py-4 font-medium">{role === 'consumer' ? 'Provider' : 'Customer'}</th>
                            <th className="px-6 py-4 font-medium">Date</th>
                            <th className="px-6 py-4 font-medium">Amount</th>
                            <th className="px-6 py-4 font-medium">Status</th>
                            <th className="px-6 py-4 font-medium">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {bookings.map((booking) => (
                            <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4 font-medium text-gray-900">
                                    <Link href={`/booking/${booking.id}`} className="hover:text-primary">
                                        {booking.serviceName}
                                    </Link>
                                </td>
                                <td className="px-6 py-4 text-gray-600">
                                    {role === 'consumer' ? booking.providerName : booking.customerName}
                                </td>
                                <td className="px-6 py-4 text-gray-600">
                                    {new Date(booking.date).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 font-medium text-gray-900">৳{booking.amount}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                                        {booking.status.replace('_', ' ')}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex gap-2">
                                        <Link
                                            href={`/booking/${booking.id}`}
                                            className="text-xs text-primary hover:text-primary/80 font-medium"
                                        >
                                            View
                                        </Link>
                                        <Link
                                            href={`/dashboard/messages?bookingId=${booking.id}`}
                                            className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                                        >
                                            Message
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
