'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { io, Socket } from 'socket.io-client';
import { getCookie } from 'cookies-next';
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

const getSocket = () => {
    if (!socket) {
        // Get session token from cookies
        const sessionToken = getCookie('next-auth.session-token') || getCookie('__Secure-next-auth.session-token');

        socket = io({
            path: '/api/socket',
            autoConnect: true,
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 10,
            auth: {
                token: sessionToken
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
    const [connectionError, setConnectionError] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const processedMessageIds = useRef<Set<string>>(new Set(initialMessages.map(m => m.id)));

    const currentUserId = session?.user ? parseInt((session.user as any).id) : null;
    const currentUserRole = (session?.user as any)?.role;

    console.log('ChatWindow mounted', { bookingId, currentUserId, currentUserRole });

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
            console.log('No session, skipping socket setup');
            return;
        }

        console.log('Setting up socket connection for booking', bookingId);
        const socketInstance = getSocket();

        const onConnect = () => {
            console.log('✅ Socket CONNECTED');
            setIsConnected(true);
            setConnectionError('');
            socketInstance.emit('join_room', bookingId.toString());
            console.log('Joined room:', bookingId);
        };

        const onDisconnect = (reason: string) => {
            console.log('❌ Socket DISCONNECTED:', reason);
            setIsConnected(false);
            setConnectionError(`Disconnected: ${reason}`);
        };

        const onConnectError = (error: Error) => {
            console.error('❌ Socket CONNECTION ERROR:', error);
            setIsConnected(false);
            setConnectionError(`Connection error: ${error.message}`);
        };

        const onMessage = (message: any) => {
            console.log('📨 Received message via socket:', message);

            // Normalize message structure
            const normalizedMessage: ChatMessage = {
                id: message.id,
                senderId: message.sender_id || message.senderId,
                content: message.content,
                createdAt: message.created_at || message.createdAt,
                attachments: message.attachments || [],
                status: message.status || 'sent'
            };

            if (processedMessageIds.current.has(normalizedMessage.id)) {
                console.log('⚠️ Message already processed, skipping:', normalizedMessage.id);
                return;
            }

            console.log('✅ Adding new message to UI');
            processedMessageIds.current.add(normalizedMessage.id);
            setMessages((prev) => {
                const newMessages = [...prev, normalizedMessage];
                console.log('New messages array length:', newMessages.length);
                return newMessages;
            });
            scrollToBottom();
        };

        socketInstance.on('connect', onConnect);
        socketInstance.on('disconnect', onDisconnect);
        socketInstance.on('connect_error', onConnectError);
        socketInstance.on('message:receive', onMessage);

        // If already connected, trigger onConnect
        if (socketInstance.connected) {
            console.log('Socket already connected');
            onConnect();
        } else {
            console.log('Connecting socket...');
        }

        // Fetch initial messages if needed
        if (initialMessages.length === 0) {
            fetchMessages();
        }

        return () => {
            console.log('Cleaning up socket listeners');
            socketInstance.off('connect', onConnect);
            socketInstance.off('disconnect', onDisconnect);
            socketInstance.off('connect_error', onConnectError);
            socketInstance.off('message:receive', onMessage);
            socketInstance.emit('leave_room', bookingId.toString());
        };
    }, [bookingId, session, currentUserId]);

    const fetchMessages = async () => {
        console.log('Fetching messages for booking', bookingId);
        try {
            const res = await fetch(`/api/bookings/${bookingId}/messages`);
            if (res.ok) {
                const data = await res.json();
                console.log('Fetched messages:', data.messages.length);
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
        const socketInstance = getSocket();
        console.log('Sending message, socket connected:', socketInstance.connected);

        if (socketInstance.connected) {
            console.log('Emitting message via socket');
            socketInstance.emit('message:send', {
                bookingId: bookingId.toString(),
                content,
                attachments
            });
        } else {
            console.log('Using API fallback');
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
            <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-brand-primary/5 to-transparent rounded-t-xl">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <div className="w-10 h-10 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary font-bold text-lg">
                            {participantName?.charAt(0).toUpperCase()}
                        </div>
                        <span className={`absolute bottom-0 right-0 w-3 h-3 border-2 border-white rounded-full ${isConnected ? 'bg-green-500' : 'bg-orange-500'}`}></span>
                    </div>
                    <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{participantName}</h3>
                        {serviceName && <p className="text-xs text-gray-500">{serviceName}</p>}
                        <span className="text-xs text-gray-400">
                            {isConnected ? '🟢 Socket Connected' : '🟠 Using API (Socket offline)'}
                        </span>
                    </div>
                </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                {messages.length === 0 ? <p className="text-center text-gray-400">No messages yet</p> :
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
            <div className="p-4 border-t border-gray-100">
                <ChatInput onSendMessage={handleSendMessage} onTyping={() => { }} disabled={false} />
            </div>
        </div>
    );
}
