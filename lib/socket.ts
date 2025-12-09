import { io, Socket } from 'socket.io-client';

export interface ServerToClientEvents {
    'message:receive': (message: ChatMessage) => void;
    'typing:start': (data: { bookingId: string; userId: number }) => void;
    'typing:stop': (data: { bookingId: string; userId: number }) => void;
    'presence:update': (data: { userId: number; isOnline: boolean }) => void;
    'error': (error: { message: string }) => void;
}

export interface ClientToServerEvents {
    'join_room': (bookingId: string) => void;
    'leave_room': (bookingId: string) => void;
    'message:send': (data: { bookingId: string; content: string; attachments?: any[] }) => void;
    'typing:start': (bookingId: string) => void;
    'typing:stop': (bookingId: string) => void;
}

export interface ChatMessage {
    id: string;
    booking_id: number;
    sender_id: number;
    content: string;
    attachments?: any;
    status: 'sent' | 'delivered' | 'read';
    created_at: string;
    sender_role?: 'consumer' | 'provider'; // Added for UI convenience
    sender_name?: string; // Added for UI convenience
}

let socket: Socket<ServerToClientEvents, ClientToServerEvents> | null = null;

export const getSocket = () => {
    if (!socket) {
        socket = io({
            path: '/api/socket',
            autoConnect: false, // Wait for auth
        });
    }
    return socket;
};
