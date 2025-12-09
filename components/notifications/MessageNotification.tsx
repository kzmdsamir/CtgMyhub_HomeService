'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, usePathname } from 'next/navigation';
import { io, Socket } from 'socket.io-client';
import { X, MessageCircle } from 'lucide-react';

interface Notification {
    id: string;
    bookingId: number;
    senderName: string;
    message: string;
    timestamp: Date;
}

let socket: Socket;

const getSocket = () => {
    if (!socket) {
        socket = io({
            path: '/api/socket',
            autoConnect: false,
        });
    }
    return socket;
};

export default function MessageNotification() {
    const { data: session } = useSession();
    const router = useRouter();
    const pathname = usePathname();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const currentUserId = session?.user ? parseInt((session.user as any).id) : null;
    const isOnMessagesPage = pathname?.includes('/messages');

    useEffect(() => {
        if (!currentUserId) return;

        const socket = getSocket();

        const onConnect = () => {
            console.log('Notification socket connected');
        };

        const onMessage = (message: any) => {
            // Don't show notification if we're on the messages page or if it's our own message
            if (isOnMessagesPage || message.sender_id === currentUserId) return;

            const notification: Notification = {
                id: message.id,
                bookingId: message.booking_id,
                senderName: message.sender_name || 'Someone',
                message: message.content,
                timestamp: new Date()
            };

            setNotifications(prev => [notification, ...prev].slice(0, 5));
            setUnreadCount(prev => prev + 1);

            // Auto-dismiss after 5 seconds
            setTimeout(() => {
                setNotifications(prev => prev.filter(n => n.id !== notification.id));
            }, 5000);

            // Optional: Play notification sound
            try {
                const audio = new Audio('/notification.mp3');
                audio.volume = 0.3;
                audio.play().catch(() => { });
            } catch (e) { }
        };

        socket.on('connect', onConnect);
        socket.on('message:receive', onMessage);

        if (!socket.connected) {
            socket.connect();
        }

        return () => {
            socket.off('connect', onConnect);
            socket.off('message:receive', onMessage);
        };
    }, [currentUserId, isOnMessagesPage]);

    const handleNotificationClick = (bookingId: number, notificationId: string) => {
        setNotifications(prev => prev.filter(n => n.id !== notificationId));
        setUnreadCount(prev => Math.max(0, prev - 1));
        router.push(`/dashboard/messages?booking=${bookingId}`);
    };

    const dismissNotification = (notificationId: string) => {
        setNotifications(prev => prev.filter(n => n.id !== notificationId));
    };

    return (
        <>
            {/* Toast Notifications */}
            <div className="fixed top-20 right-4 z-50 space-y-2 max-w-sm">
                {notifications.map(notif => (
                    <div
                        key={notif.id}
                        className="bg-white border border-gray-200 rounded-lg shadow-lg p-4 cursor-pointer hover:shadow-xl transition-shadow animate-slide-in-right"
                        onClick={() => handleNotificationClick(notif.bookingId, notif.id)}
                    >
                        <div className="flex items-start gap-3">
                            <div className="p-2 bg-brand-primary/10 rounded-full">
                                <MessageCircle className="w-5 h-5 text-brand-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                    <h4 className="font-semibold text-sm text-gray-900">{notif.senderName}</h4>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            dismissNotification(notif.id);
                                        }}
                                        className="text-gray-400 hover:text-gray-600"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                                <p className="text-sm text-gray-600 line-clamp-2 mt-1">
                                    {notif.message}
                                </p>
                                <span className="text-xs text-gray-400 mt-1 block">Just now</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Unread Badge (can be placed on Messages menu item) */}
            {unreadCount > 0 && !isOnMessagesPage && (
                <div className="fixed bottom-4 right-4 z-50">
                    <button
                        onClick={() => router.push('/dashboard/messages')}
                        className="bg-brand-primary text-white rounded-full p-4 shadow-lg hover:shadow-xl transition-all relative"
                    >
                        <MessageCircle className="w-6 h-6" />
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    </button>
                </div>
            )}

            <style jsx>{`
                @keyframes slide-in-right {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                .animate-slide-in-right {
                    animation: slide-in-right 0.3s ease-out;
                }
            `}</style>
        </>
    );
}
