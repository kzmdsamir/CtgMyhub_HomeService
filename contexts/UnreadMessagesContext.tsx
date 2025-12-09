'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useSession } from 'next-auth/react';
import { io, Socket } from 'socket.io-client';

interface UnreadCounts {
    [bookingId: number]: number;
}

interface UnreadContextType {
    unreadCounts: UnreadCounts;
    totalUnread: number;
    markAsRead: (bookingId: number) => void;
    incrementUnread: (bookingId: number) => void;
}

const UnreadContext = createContext<UnreadContextType | undefined>(undefined);

let socket: Socket | null = null;

const getSocket = (userId: string) => {
    if (!socket) {
        socket = io({
            path: '/api/socket',
            autoConnect: true,
            auth: {
                userId: userId
            }
        });
    }
    return socket;
};

export function UnreadMessagesProvider({ children }: { children: ReactNode }) {
    const { data: session } = useSession();
    const [unreadCounts, setUnreadCounts] = useState<UnreadCounts>({});

    const currentUserId = session?.user ? parseInt((session.user as any).id) : null;

    useEffect(() => {
        if (!currentUserId) return;

        const socketInstance = getSocket(currentUserId.toString());

        const onMessage = (message: any) => {
            console.log('📬 Unread context received message:', message);

            if (message.sender_id === currentUserId || message.senderId === currentUserId) {
                console.log('⏭️  Skipping own message');
                return;
            }

            const bookingId = message.booking_id || message.bookingId;
            if (!bookingId) {
                console.log('⚠️  No booking ID in message');
                return;
            }

            console.log(`📊 Incrementing unread for booking ${bookingId}`);
            setUnreadCounts(prev => {
                const newCounts = {
                    ...prev,
                    [bookingId]: (prev[bookingId] || 0) + 1
                };
                console.log('📊 New unread counts:', newCounts);
                return newCounts;
            });
        };

        socketInstance.on('message:receive', onMessage);
        console.log('👂 Unread context listening for messages');

        return () => {
            socketInstance.off('message:receive', onMessage);
        };
    }, [currentUserId]);

    const markAsRead = (bookingId: number) => {
        setUnreadCounts(prev => {
            const newCounts = { ...prev };
            delete newCounts[bookingId];
            return newCounts;
        });
    };

    const incrementUnread = (bookingId: number) => {
        setUnreadCounts(prev => ({
            ...prev,
            [bookingId]: (prev[bookingId] || 0) + 1
        }));
    };

    const totalUnread = Object.values(unreadCounts).reduce((sum, count) => sum + count, 0);

    return (
        <UnreadContext.Provider value={{ unreadCounts, totalUnread, markAsRead, incrementUnread }}>
            {children}
        </UnreadContext.Provider>
    );
}

export function useUnreadMessages() {
    const context = useContext(UnreadContext);
    if (!context) {
        throw new Error('useUnreadMessages must be used within UnreadMessagesProvider');
    }
    return context;
}

export function UnreadBadge({ bookingId, className = '' }: { bookingId: number; className?: string }) {
    const { unreadCounts } = useUnreadMessages();
    const count = unreadCounts[bookingId] || 0;

    if (count === 0) return null;

    return (
        <span className={`inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-red-500 rounded-full animate-pulse ${className}`}>
            {count > 99 ? '99+' : count}
        </span>
    );
}
