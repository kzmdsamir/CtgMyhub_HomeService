'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

interface Booking {
    id: number;
    serviceName: string;
    customerName?: string;
    providerName?: string;
}

export default function MessagesPage() {
    const { data: session } = useSession();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [selectedBooking, setSelectedBooking] = useState<number | null>(null);
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBookings();
    }, []);

    useEffect(() => {
        if (selectedBooking) {
            fetchMessages(selectedBooking);
        }
    }, [selectedBooking]);

    const fetchBookings = async () => {
        try {
            const response = await fetch('/api/bookings');
            if (response.ok) {
                const data = await response.json();
                setBookings(data.bookings || []);

                // Check if bookingId is in URL
                const urlParams = new URLSearchParams(window.location.search);
                const bookingIdFromUrl = urlParams.get('bookingId');

                if (bookingIdFromUrl) {
                    setSelectedBooking(parseInt(bookingIdFromUrl));
                } else if (data.bookings?.length > 0) {
                    setSelectedBooking(data.bookings[0].id);
                }
            }
        } catch (error) {
            console.error('Error fetching bookings:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchMessages = async (bookingId: number) => {
        try {
            const response = await fetch(`/api/messages?bookingId=${bookingId}`);
            if (response.ok) {
                const data = await response.json();
                setMessages(data.messages || []);
            }
        } catch (error) {
            console.error('Error fetching messages:', error);
        }
    };

    const sendMessage = async () => {
        if (!message.trim() || !selectedBooking) return;

        try {
            const response = await fetch('/api/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    bookingId: selectedBooking,
                    message: message.trim(),
                }),
            });

            if (response.ok) {
                setMessage('');
                fetchMessages(selectedBooking);
            }
        } catch (error) {
            console.error('Error sending message:', error);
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
        <div className="h-[calc(100vh-8rem)]">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Messages</h1>

            {bookings.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center text-gray-500">
                    <p>No bookings found to message about.</p>
                    <p className="text-sm mt-2">Start a booking to enable messaging.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-full">
                    {/* Conversations List */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="bg-gray-50 px-4 py-3 border-b">
                            <h2 className="font-semibold text-gray-900">Conversations</h2>
                        </div>
                        <div className="overflow-y-auto max-h-[calc(100vh-16rem)]">
                            {bookings.map((booking) => (
                                <button
                                    key={booking.id}
                                    onClick={() => setSelectedBooking(booking.id)}
                                    className={`w-full text-left px-4 py-3 border-b hover:bg-gray-50 transition-colors ${selectedBooking === booking.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                                        }`}
                                >
                                    <div className="font-medium text-gray-900">{booking.serviceName}</div>
                                    <div className="text-sm text-gray-600">
                                        {userRole === 'provider' ? booking.customerName : booking.providerName}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Chat Area */}
                    <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col">
                        <div className="bg-gray-50 px-4 py-3 border-b">
                            <h2 className="font-semibold text-gray-900">
                                {bookings.find((b) => b.id === selectedBooking)?.serviceName || 'Select a conversation'}
                            </h2>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {messages.map((msg, index) => (
                                <div
                                    key={index}
                                    className={`flex ${msg.senderName === session?.user?.name ? 'justify-end' : 'justify-start'
                                        }`}
                                >
                                    <div
                                        className={`max-w-xs px-4 py-2 rounded-lg ${msg.senderName === session?.user?.name
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-200 text-gray-900'
                                            }`}
                                    >
                                        <p className="text-sm">{msg.message}</p>
                                        <p className="text-xs mt-1 opacity-70">
                                            {new Date(msg.createdAt).toLocaleTimeString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Input Area */}
                        <div className="border-t p-4">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                                    placeholder="Type a message..."
                                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                                />
                                <button
                                    onClick={sendMessage}
                                    disabled={!message.trim()}
                                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    Send
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
