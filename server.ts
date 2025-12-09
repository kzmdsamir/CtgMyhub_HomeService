import 'dotenv/config';
import { createServer } from 'http';
import next from 'next';
import { Server as SocketIOServer } from 'socket.io';
import { sql } from './lib/db';
import { randomUUID } from 'crypto';
import jwt from 'jsonwebtoken';

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

app.prepare().then(() => {
    const httpServer = createServer(handler);
    const io = new SocketIOServer(httpServer, {
        path: '/api/socket',
        cors: { origin: '*' }
    });

    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth.token || socket.handshake.headers.cookie?.match(/next-auth.session-token=([^;]+)/)?.[1];

            if (!token) {
                return next(new Error('Authentication required'));
            }

            const decoded = jwt.verify(token, process.env.NEXTAUTH_SECRET!) as any;
            socket.data.user = { id: decoded.id || decoded.sub, role: decoded.role };
            next();
        } catch (err) {
            next(new Error('Invalid token'));
        }
    });

    io.on('connection', (socket) => {
        console.log('Client connected:', socket.id);

        socket.on('join_room', async (bookingId: string) => {
            socket.join(bookingId);
            console.log(`User ${socket.data.user?.id} joined room ${bookingId}`);
        });

        socket.on('leave_room', (bookingId: string) => {
            socket.leave(bookingId);
        });

        socket.on('message:send', async ({ bookingId, content, attachments }) => {
            try {
                const senderId = parseInt(socket.data.user.id);
                const messageId = randomUUID();
                const attachmentsJson = JSON.stringify(attachments || []);
                const createdAt = new Date();

                await sql.query(`
                    INSERT INTO messages (id, booking_id, sender_id, content, attachments, status, created_at)
                    VALUES (?, ?, ?, ?, ?, 'sent', ?)
                `, [messageId, parseInt(bookingId), senderId, content, attachmentsJson, createdAt]);

                const message = {
                    id: messageId,
                    booking_id: parseInt(bookingId),
                    sender_id: senderId,
                    content,
                    attachments: attachments || [],
                    status: 'sent',
                    created_at: createdAt.toISOString()
                };

                io.to(bookingId).emit('message:receive', message);
            } catch (err) {
                console.error('Message send error:', err);
                socket.emit('error', { message: 'Failed to send message' });
            }
        });

        socket.on('typing:start', (bookingId: string) => {
            socket.to(bookingId).emit('typing:start', {
                bookingId,
                userId: parseInt(socket.data.user.id)
            });
        });

        socket.on('typing:stop', (bookingId: string) => {
            socket.to(bookingId).emit('typing:stop', {
                bookingId,
                userId: parseInt(socket.data.user.id)
            });
        });

        socket.on('disconnect', () => {
            console.log('Client disconnected:', socket.id);
        });
    });

    httpServer.listen(port, () => {
        console.log(`> Server running on http://${hostname}:${port}`);
        console.log(`> Socket.IO ready on path: /api/socket`);
    });
});
