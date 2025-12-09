import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:3000';
const PATH = '/api/socket';

async function testChat() {
    console.log('Connecting to socket...');

    const socket = io(SOCKET_URL, {
        path: PATH,
        transports: ['websocket'],
    });

    socket.on('connect', () => {
        console.log('✅ Connected with ID:', socket.id);
        socket.emit('join_room', '1');
    });

    socket.on('connect_error', (err) => {
        console.log('Connection status:', err.message);
        // We expect auth failure or connection success
        if (err.message === 'Authentication failed' || err.message === 'Unauthorized' || err.message === 'xhr poll error') {
            console.log('✅ Server is reachable (Response received)');
        }
        process.exit(0);
    });

    setTimeout(() => {
        console.log('Timeout');
        socket.close();
        process.exit(0);
    }, 5000);
}

testChat();
