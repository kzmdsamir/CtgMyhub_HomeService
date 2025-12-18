'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { io, Socket } from 'socket.io-client';
import { Send, ArrowLeft, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useUnreadMessages } from '@/contexts/UnreadMessagesContext';

interface ChatMessage {
    id: string;
    senderId: number;
    sender_id?: number;
    senderName?: string;
    content: string;
    createdAt?: string;
    created_at?: string;
    attachments?: any[];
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
            auth: { userId }
        });
    }
    return socket;
};

export default function ChatWindow({ bookingId, providerName, className = '', initialMessages = [] }: ChatWindowProps) {
    const router = useRouter();
    const { data: session } = useSession();
    const { markAsRead } = useUnreadMessages();
    const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
    const [inputValue, setInputValue] = useState('');
    const [sending, setSending] = useState(false);
    const [participantName, setParticipantName] = useState(providerName || 'Loading...');
    const [participantImage, setParticipantImage] = useState<string | null>(null);
    const [serviceName, setServiceName] = useState('');
    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const processedMessageIds = useRef<Set<string>>(new Set(initialMessages.map(m => m.id)));

    const currentUserId = session?.user ? parseInt((session.user as any).id) : null;
    const currentUserRole = (session?.user as any)?.role;

    // Mark conversation as read when opened
    useEffect(() => {
        markAsRead(bookingId);
    }, [bookingId, markAsRead]);

    useEffect(() => {
        const fetchBookingDetails = async () => {
            try {
                const res = await fetch(`/api/bookings/${bookingId}`);
                if (res.ok) {
                    const booking = await res.json();
                    const isProvider = currentUserRole === 'provider';
                    const name = isProvider ? booking.customerName : booking.providerName;
                    if (name) setParticipantName(name);
                    setServiceName(booking.serviceName || booking.service?.name || '');

                    // Fetch profile picture if it's a provider
                    if (!isProvider && booking.providerId) {
                        const providerRes = await fetch(`/api/providers/${booking.providerId}`);
                        if (providerRes.ok) {
                            const providerData = await providerRes.json();
                            if (providerData.profile_picture) {
                                setParticipantImage(providerData.profile_picture);
                            }
                        }
                    }
                }
            } catch (error) {
                console.error('Failed to fetch booking details', error);
            }
        };

        if (bookingId && currentUserRole) {
            fetchBookingDetails();
        }
    }, [bookingId, currentUserRole]);

    // Extract participant name from messages if not set
    useEffect(() => {
        if (messages.length > 0 && participantName === 'Loading...') {
            const otherUserMessage = messages.find(msg =>
                (msg.senderId || msg.sender_id) !== currentUserId && msg.senderName
            );
            if (otherUserMessage?.senderName) {
                setParticipantName(otherUserMessage.senderName);
            }
        }
    }, [messages, currentUserId, participantName]);

    useEffect(() => {
        if (!session?.user || !currentUserId) return;

        const socketInstance = getSocket(currentUserId.toString());

        const onConnect = () => {
            socketInstance.emit('join_room', bookingId.toString());
        };

        const onMessage = (message: any) => {
            const normalizedMessage: ChatMessage = {
                id: message.id,
                senderId: message.sender_id || message.senderId,
                senderName: message.senderName,
                content: message.content,
                createdAt: message.created_at || message.createdAt,
                attachments: message.attachments || [],
            };

            if (processedMessageIds.current.has(normalizedMessage.id)) return;

            processedMessageIds.current.add(normalizedMessage.id);
            setMessages((prev) => [...prev, normalizedMessage]);
            scrollToBottom();
        };

        socketInstance.on('connect', onConnect);
        socketInstance.on('message:receive', onMessage);

        if (socketInstance.connected) {
            onConnect();
        }

        if (initialMessages.length === 0) {
            fetchMessages();
        }

        return () => {
            socketInstance.off('connect', onConnect);
            socketInstance.off('message:receive', onMessage);
            socketInstance.emit('leave_room', bookingId.toString());
        };
    }, [bookingId, session, currentUserId]);

    const fetchMessages = async () => {
        try {
            const res = await fetch(`/api/bookings/${bookingId}/messages`);
            if (res.ok) {
                const data = await res.json();
                setMessages(data.messages);
                data.messages.forEach((m: ChatMessage) => processedMessageIds.current.add(m.id));
                scrollToBottom();
            }
        } catch (error) {
            console.error('Error fetching messages:', error);
        }
    };

    // Auto-scroll to bottom when messages change
    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        if (messagesContainerRef.current) {
            // Use setTimeout to ensure DOM is updated
            setTimeout(() => {
                if (messagesContainerRef.current) {
                    const { scrollHeight, clientHeight } = messagesContainerRef.current;
                    messagesContainerRef.current.scrollTop = scrollHeight - clientHeight;
                }
            }, 50);
        }
    };

    const handleSend = async () => {
        if (!inputValue.trim() || sending) return;

        const content = inputValue.trim();

        setSending(true);
        setInputValue('');

        try {
            const socketInstance = getSocket(currentUserId?.toString() || '');

            if (socketInstance.connected) {
                socketInstance.emit('message:send', {
                    bookingId: bookingId.toString(),
                    content,
                    attachments: []
                });
            } else {
                const res = await fetch(`/api/bookings/${bookingId}/messages`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ content, attachments: [] })
                });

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
                } else {
                    setInputValue(content);
                }
            }
        } catch (error) {
            setInputValue(content);
        } finally {
            setSending(false);
            inputRef.current?.focus();
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const getInitials = (name?: string) => {
        if (!name) return '?';
        return name
            .split(' ')
            .filter(n => n)
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2) || '?';
    };

    return (
        <div className={`fixed inset-0 md:relative md:h-full bg-white flex flex-col md:rounded-xl md:shadow-sm md:border md:border-gray-100 ${className}`}>
            {/* Modern Mobile Header */}
            <div className="flex-shrink-0 bg-white border-b border-gray-200 p-3 shadow-sm md:hidden">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => router.back()}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                    </button>
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="relative flex-shrink-0">
                            {participantImage ? (
                                <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-brand-primary shadow-md">
                                    <Image
                                        src={participantImage}
                                        alt={participantName}
                                        width={44}
                                        height={44}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            ) : (
                                <div className="w-11 h-11 rounded-full bg-brand-primary flex items-center justify-center text-white font-bold text-sm shadow-md">
                                    {getInitials(participantName)}
                                </div>
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-gray-900 truncate text-base">{participantName}</h3>
                            {serviceName && (
                                <p className="text-xs text-gray-500 truncate">{serviceName}</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Professional Desktop Header */}
            <div className="hidden md:flex flex-shrink-0 p-4 border-b border-gray-100 bg-gray-50">
                <div className="flex items-center gap-4 w-full">
                    <div className="relative flex-shrink-0">
                        {participantImage ? (
                            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-brand-primary shadow-lg">
                                <Image
                                    src={participantImage}
                                    alt={participantName}
                                    width={48}
                                    height={48}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        ) : (
                            <div className="w-12 h-12 rounded-full bg-brand-primary flex items-center justify-center text-white font-bold shadow-lg">
                                {getInitials(participantName)}
                            </div>
                        )}
                        <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-gray-900 truncate text-lg">{participantName}</h3>
                        {serviceName && (
                            <p className="text-sm text-gray-600 truncate flex items-center gap-1">
                                <span className="text-gray-400">•</span> {serviceName}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Messages Area */}
            <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-4 pb-6 space-y-3 bg-gray-50" style={{ overscrollBehavior: 'contain' }}>
                {messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center">
                            <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gray-100 flex items-center justify-center">
                                <User className="w-8 h-8 text-gray-400" />
                            </div>
                            <div className="text-gray-500 text-sm font-medium">No messages yet</div>
                            <div className="text-gray-400 text-xs mt-1">Start the conversation</div>
                        </div>
                    </div>
                ) :
                    messages.map(msg => {
                        const isOwn = (msg.senderId || msg.sender_id) === currentUserId;
                        return (
                            <div key={msg.id} className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
                                {!isOwn && msg.senderName && (
                                    <div className="text-xs text-gray-600 font-medium mb-1.5 px-3">
                                        {msg.senderName}
                                    </div>
                                )}
                                <div className={`max-w-[85%] md:max-w-[70%] ${isOwn
                                    ? 'bg-brand-primary text-white shadow-md'
                                    : 'bg-white border border-gray-200 text-gray-800 shadow-sm'
                                    } rounded-2xl px-4 py-2.5`}>
                                    <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">{msg.content}</p>
                                </div>
                            </div>
                        );
                    })
                }
            </div>

            {/* Modern Input Area */}
            <div className="flex-shrink-0 p-3 bg-white border-t border-gray-200 safe-area-padding">
                <div className="flex items-end gap-2">
                    <textarea
                        ref={inputRef}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyPress}
                        placeholder="Type a message..."
                        rows={1}
                        disabled={sending}
                        className="flex-1 resize-none rounded-3xl border-2 border-gray-300 px-4 py-3 text-sm focus:outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 max-h-24 bg-white disabled:opacity-50 transition-all"
                        style={{ minHeight: '48px' }}
                    />
                    <button
                        onClick={handleSend}
                        disabled={!inputValue.trim() || sending}
                        className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center transition-all transform ${inputValue.trim() && !sending
                            ? 'bg-brand-primary text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95'
                            : 'bg-gray-200 text-gray-400'
                            }`}
                    >
                        {sending ? (
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                            <Send className="w-5 h-5" />
                        )}
                    </button>
                </div>
            </div>

            <style jsx>{`
                .safe-area-padding {
                    padding-bottom: max(12px, env(safe-area-inset-bottom));
                }
            `}</style>
        </div>
    );
}
