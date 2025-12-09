'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import ChatWindow from './ChatWindow';
import { format } from 'date-fns';
import { UnreadBadge } from '@/contexts/UnreadMessagesContext';

interface BookingPreview {
    id: number;
    serviceName: string;
    providerName: string;
    customerName: string; // Add this
    date: string;
    status: string;
    // user specific fields from API
    otherPartyName?: string;
}

export default function ChatDashboard() {
    const { data: session } = useSession();
    const searchParams = useSearchParams();
    const initialBookingId = searchParams.get('bookingId');

    const [bookings, setBookings] = useState<BookingPreview[]>([]);
    const [selectedBookingId, setSelectedBookingId] = useState<number | null>(
        initialBookingId ? parseInt(initialBookingId) : null
    );
    const [loading, setLoading] = useState(true);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    useEffect(() => {
        fetchConversations();
    }, [session]);

    const fetchConversations = async () => {
        try {
            const res = await fetch('/api/bookings');
            if (res.ok) {
                const data = await res.json();
                // Filter for relevant statuses if needed, or show all
                setBookings(data.bookings || []);
            }
        } catch (error) {
            console.error('Error fetching conversations:', error);
        } finally {
            setLoading(false);
        }
    };

    const userRole = (session?.user as any)?.role;

    const getOtherPartyName = (booking: any) => {
        return userRole === 'provider' ? booking.customerName : booking.providerName;
    };

    if (loading) {
        return <div className="p-8 text-center">Loading conversations...</div>;
    }

    // Mobile view logic: if selected and mobile, show chat only. Else show list.
    const showList = !isMobile || !selectedBookingId;
    const showChat = selectedBookingId;

    return (
        <div className="flex h-[calc(100vh-120px)] bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Sidebar / List */}
            {showList && (
                <div className={`${isMobile ? 'w-full' : 'w-1/3 border-r border-gray-100'} flex flex-col`}>
                    <div className="p-4 border-b border-gray-100 bg-gray-50">
                        <h2 className="font-semibold text-gray-800">Messages</h2>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        {bookings.length === 0 ? (
                            <div className="p-4 text-center text-gray-400">No conversations found</div>
                        ) : (
                            bookings.map((booking) => {
                                const otherName = getOtherPartyName(booking);
                                const isSelected = selectedBookingId === booking.id;
                                return (
                                    <div
                                        key={booking.id}
                                        onClick={() => setSelectedBookingId(booking.id)}
                                        className={`p-4 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors ${isSelected ? 'bg-blue-50 border-l-4 border-l-brand-primary' : ''
                                            }`}
                                    >
                                        <div className="flex justify-between items-start mb-1">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-medium text-gray-900">{booking.serviceName}</h3>
                                                <UnreadBadge bookingId={booking.id} />
                                            </div>
                                            <span className="text-xs text-gray-400">
                                                {format(new Date(booking.date), 'MMM d')}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-600 truncate">{otherName}</p>
                                        <span className={`text-xs px-2 py-0.5 rounded-full mt-2 inline-block ${booking.status === 'completed' ? 'bg-green-100 text-green-700' :
                                            booking.status === 'accepted' || booking.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                                                'bg-gray-100 text-gray-600'
                                            }`}>
                                            {booking.status}
                                        </span>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            )}

            {/* Chat Area */}
            {(!isMobile || showChat) && (
                <div className={`${isMobile ? 'w-full fixed inset-0 z-50 bg-white' : 'w-2/3'} flex flex-col`}>
                    {selectedBookingId ? (
                        <div className="h-full flex flex-col">
                            {isMobile && (
                                <button
                                    onClick={() => setSelectedBookingId(null)}
                                    className="p-4 border-b border-gray-100 text-brand-primary font-medium flex items-center"
                                >
                                    ← Back to Messages
                                </button>
                            )}
                            <ChatWindow
                                bookingId={selectedBookingId}
                                providerName={getOtherPartyName(bookings.find(b => b.id === selectedBookingId))}
                                className="h-full border-none shadow-none rounded-none"
                            />
                        </div>
                    ) : (
                        <div className="h-full flex items-center justify-center text-gray-400 bg-gray-50">
                            Select a conversation to start chatting
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
