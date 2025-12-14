'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';

interface Booking {
    id: number;
    serviceName: string;
    providerName: string;
    customerName?: string;
    customerPhone?: string;
    customerAddress?: string;
    date: string;
    hours: number;
    tasks?: string;
    totalAmount: number;
    status: string;
    customerTotalBookings?: number;
    customerTotalSpent?: number;
}

export default function BookingsPage() {
    const { data: session } = useSession();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const response = await fetch('/api/bookings');
            if (response.ok) {
                const data = await response.json();
                setBookings(data.bookings || []);
            }
        } catch (error) {
            console.error('Error fetching bookings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (bookingId: number, newStatus: string) => {
        try {
            const response = await fetch(`/api/bookings/${bookingId}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus }),
            });

            if (response.ok) {
                // Refresh bookings list
                fetchBookings();
                setSelectedBooking(null); // Close modal
                alert(`Booking ${newStatus === 'accepted' ? 'accepted' : 'rejected'} successfully!`);
            } else {
                const error = await response.json();
                alert(`Failed to update booking: ${error.error}`);
            }
        } catch (error) {
            console.error('Error updating booking:', error);
            alert('Failed to update booking. Please try again.');
        }
    };

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'completed': return 'bg-green-100 text-green-700';
            case 'accepted': return 'bg-blue-100 text-blue-700';
            case 'cancelled': return 'bg-red-100 text-red-700';
            case 'in_progress': return 'bg-purple-100 text-purple-700';
            default: return 'bg-yellow-100 text-yellow-700';
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    const userRole = (session?.user as any)?.role;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">My Bookings</h1>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-500">
                            <tr>
                                <th className="px-6 py-4 font-medium">ID</th>
                                <th className="px-6 py-4 font-medium">Service</th>
                                <th className="px-6 py-4 font-medium">{userRole === 'consumer' ? 'Provider' : 'Customer'}</th>
                                <th className="px-6 py-4 font-medium">Date</th>
                                <th className="px-6 py-4 font-medium">Amount</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                                <th className="px-6 py-4 font-medium">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {bookings.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                                        No bookings found.
                                    </td>
                                </tr>
                            ) : (
                                bookings.map((booking) => (
                                    <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 text-gray-500">#{booking.id}</td>
                                        <td className="px-6 py-4 font-medium text-gray-900">{booking.serviceName}</td>
                                        <td className="px-6 py-4 text-gray-600">
                                            {userRole === 'consumer' ? booking.providerName : booking.customerName}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">
                                            {new Date(booking.date).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 font-medium text-gray-900">৳{booking.totalAmount}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                                                {booking.status.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {userRole === 'provider' && booking.status === 'requested' ? (
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => setSelectedBooking(booking)}
                                                        className="px-3 py-1.5 bg-gray-100 text-gray-700 text-xs rounded hover:bg-gray-200 transition-colors"
                                                    >
                                                        View Details
                                                    </button>
                                                    <button
                                                        onClick={() => handleStatusUpdate(booking.id, 'accepted')}
                                                        className="px-3 py-1.5 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition-colors"
                                                    >
                                                        Accept
                                                    </button>
                                                    <button
                                                        onClick={() => handleStatusUpdate(booking.id, 'cancelled')}
                                                        className="px-3 py-1.5 bg-red-600 text-white text-xs rounded hover:bg-red-700 transition-colors"
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            ) : (
                                                <Link
                                                    href={`/booking/${booking.id}`}
                                                    className="text-primary hover:text-primary/80 font-medium"
                                                >
                                                    View Details
                                                </Link>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* View Details Modal for Providers */}
            {selectedBooking && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-gray-900">Booking Request Details</h2>
                            <button onClick={() => setSelectedBooking(null)} className="text-gray-400 hover:text-gray-600">
                                ✕
                            </button>
                        </div>

                        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">

                            {/* Customer Stats Section */}
                            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Customer Profile</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <div className="text-xs text-gray-500">Name</div>
                                        <div className="font-medium text-gray-900">{selectedBooking.customerName}</div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-gray-500">Phone</div>
                                        <div className="font-medium text-gray-900">{selectedBooking.customerPhone || 'N/A'}</div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-gray-500">Total Orders</div>
                                        <div className="font-bold text-blue-600">{selectedBooking.customerTotalBookings || 0}</div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-gray-500">Total Spent</div>
                                        <div className="font-bold text-green-600">৳{selectedBooking.customerTotalSpent || 0}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Booking Info */}
                            <div>
                                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Service Details</h3>
                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Service Type</span>
                                        <span className="font-medium">{selectedBooking.serviceName}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Requested Date</span>
                                        <span className="font-medium">{new Date(selectedBooking.date).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Total Amount</span>
                                        <span className="font-bold text-lg text-[#003B30]">৳{selectedBooking.totalAmount}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Location & Tasks */}
                            <div className="space-y-4">
                                <div>
                                    <div className="text-xs text-gray-500 mb-1">Address</div>
                                    <div className="text-sm text-gray-700 bg-gray-50 p-2 rounded-lg border border-gray-100">
                                        {selectedBooking.customerAddress || 'No address provided'}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs text-gray-500 mb-1">Task Description</div>
                                    <div className="text-sm text-gray-700 bg-gray-50 p-2 rounded-lg border border-gray-100 max-h-32 overflow-y-auto">
                                        {selectedBooking.tasks || 'No additional details'}
                                    </div>
                                </div>
                            </div>

                        </div>

                        <div className="p-6 border-t border-gray-100 bg-gray-50 flex gap-3 justify-end">
                            <button
                                onClick={() => setSelectedBooking(null)}
                                className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
                            >
                                Close
                            </button>
                            <button
                                onClick={() => handleStatusUpdate(selectedBooking.id, 'cancelled')}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium shadow-sm"
                            >
                                Reject Request
                            </button>
                            <button
                                onClick={() => handleStatusUpdate(selectedBooking.id, 'accepted')}
                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium shadow-sm"
                            >
                                Accept Request
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
