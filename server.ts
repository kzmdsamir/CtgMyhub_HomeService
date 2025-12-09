import 'dotenv/config';
import { createServer } from 'http';
import next from 'next';
import { Server as SocketIOServer } from 'socket.io';
import { sql } from './lib/db';
import { randomUUID } from 'crypto';

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

app.prepare().then(() => {
    const httpServer = createServer(handler);
    const io = new SocketIOServer(httpServer, {
        path: '/api/socket',
        cors: {
            origin: '*',
            credentials: true
        }
    });

    io.use(async (socket, next) => {
        try {
            const userId = socket.handshake.auth.userId;

            if (!userId) {
                return next(new Error('Authentication required'));
            }

            // Fetch user name for this socket connection
            const userResult = await sql.query('SELECT name FROM users WHERE id = ?', [userId]);
            const userName = userResult.rows[0]?.name || 'User';

            socket.data.user = { id: userId, name: userName };
            next();
        } catch (err) {
            console.error('Socket auth error:', err);
            next(new Error('Invalid authentication'));
        }
    });

    io.on('connection', (socket) => {
        const userId = socket.data.user?.id;
        const userName = socket.data.user?.name;

        console.log('✅ Connected:', userName);

        // Automatically join user-specific room for unread notifications
        if (userId) {
            socket.join(`user_${userId}`);
            console.log(`👤 User ${userId} joined room user_${userId}`);
        }

        socket.on('join_room', async (bookingId: string) => {
            socket.join(bookingId);
        });

        socket.on('leave_room', (bookingId: string) => {
            socket.leave(bookingId);
        });

        socket.on('message:send', async ({ bookingId, content, attachments }) => {
            try {
                const senderId = parseInt(socket.data.user.id);
                const senderName = socket.data.user.name;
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
                    senderName: senderName,
                    content,
                    attachments: attachments || [],
                    status: 'sent',
                    created_at: createdAt.toISOString()
                };

                // Emit to booking room for active chat participants
                io.to(bookingId).emit('message:receive', message);

                // Also emit to recipient's user socket for unread badge tracking
                // Get booking details to find recipient
                const bookingResult = await sql.query('SELECT consumer_id, provider_id FROM bookings WHERE id = ?', [parseInt(bookingId)]);
                if (bookingResult.rows[0]) {
                    const recipientId = senderId === bookingResult.rows[0].consumer_id
                        ? bookingResult.rows[0].provider_id
                        : bookingResult.rows[0].consumer_id;

                    // Emit to recipient's user socket
                    io.to(`user_${recipientId}`).emit('message:receive', message);
                    console.log(`📨 Sent unread notification to user_${recipientId} for booking ${bookingId}`);
                }
            } catch (err) {
                console.error('Message error:', err);
                socket.emit('error', { message: 'Failed to send message' });
            }
        });

        socket.on('disconnect', () => {
            console.log('Disconnected:', socket.data.user?.name);
        });
    });

    httpServer.listen(port, () => {
        console.log(`> Server running on http://${hostname}:${port}`);
        console.log(`> Socket.IO ready`);
    });
});
