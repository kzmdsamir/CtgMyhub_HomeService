'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import { io, Socket } from 'socket.io-client';
import { X, MessageCircle } from 'lucide-react';

interface ToastNotification {
    id: string;
    senderName: string;
    message: string;
    bookingId: number;
}

let socket: Socket | null = null;

const getSocket = (userId: string) => {
    if (!socket) {
        socket = io({
            path: '/api/socket',
            autoConnect: true,
            auth: { userId }
        });
    }
    return socket;
};

export default function MessageToast() {
    const { data: session } = useSession();
    const pathname = usePathname();
    const [toasts, setToasts] = useState<ToastNotification[]>([]);

    const currentUserId = session?.user ? parseInt((session.user as any).id) : null;
    const isOnMessagesPage = pathname?.includes('/messages');

    useEffect(() => {
        if (!currentUserId) return;

        const socketInstance = getSocket(currentUserId.toString());

        const onMessage = (message: any) => {
            // Don't show if on messages page or if it's our own message
            if (isOnMessagesPage || message.sender_id === currentUserId) return;

            const toast: ToastNotification = {
                id: message.id,
                senderName: message.senderName || 'New Message',
                message: message.content,
                bookingId: message.booking_id
            };

            setToasts(prev => [toast, ...prev].slice(0, 3));

            // Play sound
            try {
                const audio = new Audio('/notification.mp3');
                audio.volume = 0.5;
                audio.play().catch(() => { });
            } catch (e) { }

            // Auto-dismiss after 5 seconds
            setTimeout(() => {
                setToasts(prev => prev.filter(t => t.id !== toast.id));
            }, 5000);
        };

        socketInstance.on('message:receive', onMessage);

        return () => {
            socketInstance.off('message:receive', onMessage);
        };
    }, [currentUserId, isOnMessagesPage]);

    const dismissToast = (id: string) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    };

    const handleToastClick = (bookingId: number, id: string) => {
        dismissToast(id);
        window.location.href = `/dashboard/messages?booking=${bookingId}`;
    };

    if (toasts.length === 0) return null;

    return (
        <div className="fixed top-20 right-4 z-[9999] space-y-3 pointer-events-none">
            {toasts.map(toast => (
                <div
                    key={toast.id}
                    onClick={() => handleToastClick(toast.bookingId, toast.id)}
                    className="pointer-events-auto bg-white rounded-xl shadow-2xl border-2 border-brand-primary p-4 min-w-[320px] max-w-sm cursor-pointer hover:shadow-3xl transition-all transform hover:scale-105 animate-slide-in"
                >
                    <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-brand-primary to-brand-primary/70 rounded-full flex items-center justify-center">
                            <MessageCircle className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                                <h4 className="font-bold text-gray-900 truncate">
                                    {toast.senderName}
                                </h4>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        dismissToast(toast.id);
                                    }}
                                    className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                {toast.message}
                            </p>
                            <p className="text-xs text-brand-primary font-medium mt-2">
                                Click to view →
                            </p>
                        </div>
                    </div>
                </div>
            ))}

            <style jsx>{`
                @keyframes slide-in {
                    from {
                        transform: translateX(400px);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                .animate-slide-in {
                    animation: slide-in 0.3s cubic-bezier(0.68, -0.55, 0.27, 1.55);
                }
            `}</style>
        </div>
    );
}
