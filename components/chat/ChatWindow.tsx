'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { io, Socket } from 'socket.io-client';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';

interface ChatMessage {
    id: string;
    senderId: number;
    sender_id?: number;
    content: string;
    createdAt?: string;
    created_at?: string;
    attachments?: any[];
    role?: 'consumer' | 'provider';
    status?: 'sent' | 'delivered' | 'read';
}

interface ChatWindowProps {
    bookingId: number;
    providerName?: string;
    className?: string;
    initialMessages?: ChatMessage[];
}

let socket: Socket | null = null;

const getSocket = (userId: string) => {
    if (!socket) {
        socket = io({
            path: '/api/socket',
            autoConnect: true,
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 10,
            auth: {
                userId: userId
            }
        });
    }
    return socket;
};

export default function ChatWindow({ bookingId, providerName, className = '', initialMessages = [] }: ChatWindowProps) {
    const { data: session } = useSession();
    const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
    const [isConnected, setIsConnected] = useState(false);
    const [participantName, setParticipantName] = useState(providerName || 'Loading...');
    const [serviceName, setServiceName] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const processedMessageIds = useRef<Set<string>>(new Set(initialMessages.map(m => m.id)));

    const currentUserId = session?.user ? parseInt((session.user as any).id) : null;
    const currentUserRole = (session?.user as any)?.role;

    // Fetch booking details
    useEffect(() => {
        const fetchBookingDetails = async () => {
            try {
                const res = await fetch(`/api/bookings/${bookingId}`);
                if (res.ok) {
                    const booking = await res.json();
                    const isProvider = currentUserRole === 'provider';
                    setParticipantName(isProvider ? booking.customerName : booking.providerName);
                    setServiceName(booking.serviceName || booking.service?.name || '');
                }
            } catch (error) {
                console.error('Failed to fetch booking details', error);
            }
        };

        if (bookingId && currentUserRole) {
            fetchBookingDetails();
        }
    }, [bookingId, currentUserRole]);

    // Socket connection
    useEffect(() => {
        if (!session?.user || !currentUserId) {
            return;
        }

        const socketInstance = getSocket(currentUserId.toString());

        const onConnect = () => {
            console.log('✅ Socket CONNECTED');
            setIsConnected(true);
            socketInstance.emit('join_room', bookingId.toString());
        };

        const onDisconnect = () => {
            console.log('Socket disconnected');
            setIsConnected(false);
        };

        const onConnectError = (error: Error) => {
            console.error('Socket connection error:', error.message);
            setIsConnected(false);
        };

        const onMessage = (message: any) => {
            console.log('📨 Received message:', message.id);

            const normalizedMessage: ChatMessage = {
                id: message.id,
                senderId: message.sender_id || message.senderId,
                content: message.content,
                createdAt: message.created_at || message.createdAt,
                attachments: message.attachments || [],
                status: message.status || 'sent'
            };

            if (processedMessageIds.current.has(normalizedMessage.id)) {
                return;
            }

            processedMessageIds.current.add(normalizedMessage.id);
            setMessages((prev) => [...prev, normalizedMessage]);
            scrollToBottom();
        };

        socketInstance.on('connect', onConnect);
        socketInstance.on('disconnect', onDisconnect);
        socketInstance.on('connect_error', onConnectError);
        socketInstance.on('message:receive', onMessage);

        if (socketInstance.connected) {
            onConnect();
        }

        if (initialMessages.length === 0) {
            fetchMessages();
        }

        return () => {
            socketInstance.off('connect', onConnect);
            socketInstance.off('disconnect', onDisconnect);
            socketInstance.off('connect_error', onConnectError);
            socketInstance.off('message:receive', onMessage);
            socketInstance.emit('leave_room', bookingId.toString());
        };
    }, [bookingId, session, currentUserId]);

    const fetchMessages = async () => {
        try {
            const res = await fetch(`/api/bookings/${bookingId}/messages`);
            if (res.ok) {
                const data = await res.json();
                setMessages(data.messages.reverse());
                data.messages.forEach((m: ChatMessage) => processedMessageIds.current.add(m.id));
                scrollToBottom();
            }
        } catch (error) {
            console.error('Error fetching messages:', error);
        }
    };

    const scrollToBottom = () => {
        setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    };

    const handleSendMessage = (content: string, attachments?: any[]) => {
        const socketInstance = getSocket(currentUserId?.toString() || '');

        if (socketInstance.connected) {
            socketInstance.emit('message:send', {
                bookingId: bookingId.toString(),
                content,
                attachments
            });
        } else {
            // API fallback
            fetch(`/api/bookings/${bookingId}/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content, attachments })
            }).then(async (res) => {
                if (res.ok) {
                    const data = await res.json();
                    if (data.success && data.message) {
                        const msg = data.message;
                        if (!processedMessageIds.current.has(msg.id)) {
                            processedMessageIds.current.add(msg.id);
                            setMessages((prev) => [...prev, msg]);
                            scrollToBottom();
                        }
                    }
                }
            });
        }
    };

    return (
        <div className={`flex flex-col h-full bg-white rounded-xl shadow-sm border border-gray-100 ${className}`}>
            {/* Professional Header */}
            <div className="p-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-primary to-brand-primary/70 flex items-center justify-center text-white font-bold text-lg shadow-sm">
                            {participantName?.charAt(0).toUpperCase()}
                        </div>
                        {isConnected && (
                            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>
                        )}
                    </div>
                    <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{participantName}</h3>
                        {serviceName && <p className="text-xs text-gray-500">{serviceName}</p>}
                    </div>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                {messages.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="text-gray-400 text-sm">No messages yet</div>
                        <div className="text-gray-400 text-xs mt-1">Start a conversation</div>
                    </div>
                ) :
                    messages.map(msg => (
                        <MessageBubble
                            key={msg.id}
                            message={{
                                ...msg,
                                createdAt: msg.createdAt || msg.created_at || new Date().toISOString(),
                                senderId: msg.senderId || msg.sender_id || 0
                            }}
                            isOwn={msg.senderId === currentUserId || msg.sender_id === currentUserId}
                        />
                    ))
                }
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-gray-100 bg-white">
                <ChatInput onSendMessage={handleSendMessage} onTyping={() => { }} disabled={false} />
            </div>
        </div>
    );
}
