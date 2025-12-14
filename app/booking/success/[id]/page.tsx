'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Check, ShoppingBag, Calendar, MapPin, ArrowRight } from 'lucide-react';
import { TRANSPORT_FEE } from '@/lib/constants';

interface BookingDetails {
    id: number;
    serviceName: string;
    providerName: string;
    date: string;
    hours: number;
    totalAmount: number;
    customerName: string;
    customerAddress?: string;
    createdAt: string;
    pricePerHour?: number; // Optional if we want to infer it
}

export default function BookingSuccessPage() {
    const params = useParams();
    const router = useRouter();
    const { data: session } = useSession();
    const bookingId = params.id as string;

    const [booking, setBooking] = useState<BookingDetails | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBooking = async () => {
            try {
                const response = await fetch(`/api/bookings/${bookingId}`);
                if (response.ok) {
                    const data = await response.json();
                    setBooking(data.booking);
                }
            } catch (error) {
                console.error('Failed to load booking', error);
            } finally {
                setLoading(false);
            }
        };

        if (bookingId) {
            fetchBooking();
        }
    }, [bookingId]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#003B30]"></div>
            </div>
        );
    }

    if (!booking) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
                <h1 className="text-xl font-bold text-gray-800 mb-4">Booking Not Found</h1>
                <button
                    onClick={() => router.push('/dashboard/bookings')}
                    className="text-[#003B30] hover:underline"
                >
                    Go to Dashboard
                </button>
            </div>
        );
    }

    // Calculate breakdown since API returns total inclusive
    // We assume total = (rate * hours) + transport
    // But strictly we can just show Total - 80 as Subtotal
    const subTotal = booking.totalAmount - TRANSPORT_FEE;

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4">
            <div className="max-w-lg mx-auto">

                {/* Success Header */}
                <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-scale-in">
                        <Check className="w-10 h-10 text-green-600" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Booking Confirmed!</h1>
                    <p className="text-gray-500">
                        Thank you for choosing <span className="font-semibold text-gray-800">{booking.providerName}</span>.
                        We've received your order.
                    </p>
                </div>

                {/* Order Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-slide-up">
                    {/* Top Bar */}
                    <div className="bg-[#003B30]/5 p-6 border-b border-gray-100 flex justify-between items-center">
                        <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wide">Order ID</p>
                            <p className="font-mono font-bold text-gray-900">#{booking.id}</p>
                        </div>
                        <div className="bg-white/50 px-3 py-1 rounded-full text-xs font-medium text-[#003B30]">
                            {new Date(booking.createdAt).toLocaleDateString()}
                        </div>
                    </div>

                    <div className="p-6 space-y-6">

                        {/* Service Details */}
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center shrink-0">
                                <ShoppingBag className="w-6 h-6 text-gray-600" />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900">{booking.serviceName}</h3>
                                <p className="text-sm text-gray-500">Provider: {booking.providerName}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-3 bg-gray-50 rounded-xl">
                                <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
                                    <Calendar className="w-3.5 h-3.5" />
                                    <span>Date & Time</span>
                                </div>
                                <p className="font-semibold text-sm text-gray-900">
                                    {new Date(booking.date).toLocaleDateString()}
                                </p>
                                <p className="text-xs text-gray-500">Morning (Est.)</p>
                            </div>
                            <div className="p-3 bg-gray-50 rounded-xl">
                                <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
                                    <MapPin className="w-3.5 h-3.5" />
                                    <span>Location</span>
                                </div>
                                <p className="font-semibold text-sm text-gray-900 line-clamp-2">
                                    {booking.customerAddress || 'Address on file'}
                                </p>
                            </div>
                        </div>

                        {/* Financial Breakdown */}
                        <div className="border-t border-dashed border-gray-200 pt-4 space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Subtotal ({booking.hours} hrs)</span>
                                <span className="font-medium">৳{subTotal}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Transport Fee</span>
                                <span className="font-medium">৳{TRANSPORT_FEE}</span>
                            </div>
                            <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                                <span className="font-bold text-gray-900">Total Payable</span>
                                <span className="text-2xl font-bold text-[#003B30]">৳{booking.totalAmount}</span>
                            </div>
                        </div>

                    </div>
                </div>

                {/* Action Button */}
                <div className="mt-8">
                    <button
                        onClick={() => router.push('/dashboard/bookings')}
                        className="w-full bg-[#003B30] text-white py-4 rounded-xl font-bold text-lg hover:bg-[#002f26] transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                    >
                        Go to My Bookings Dashboard
                        <ArrowRight className="w-5 h-5" />
                    </button>
                    <p className="text-center text-gray-400 text-xs mt-4">
                        Need help? <a href="#" className="underline hover:text-gray-600">Contact Support</a>
                    </p>
                </div>

            </div>
        </div>
    );
}
