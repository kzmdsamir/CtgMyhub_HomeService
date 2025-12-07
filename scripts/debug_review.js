const mysql = require('mysql2/promise');

const dbConfig = {
    host: 'localhost',
    user: 'remoteuser',
    password: 'remotepass123',
    database: 'service_marketplace'
};

const CONSUMER_PHONE = '+8801456782345';

async function debugReviewIssue() {
    try {
        const connection = await mysql.createConnection(dbConfig);

        // 1. Get the consumer user ID
        const [users] = await connection.execute('SELECT id, name, role, phone FROM users WHERE phone = ?', [CONSUMER_PHONE]);
        if (users.length === 0) {
            console.log('Consumer not found!');
            return;
        }
        const consumer = users[0];
        console.log('Consumer:', consumer);

        // 2. Get the latest booking for this consumer
        const [bookings] = await connection.execute(`
            SELECT id, status, provider_id, created_at 
            FROM bookings 
            WHERE user_id = ? 
            ORDER BY created_at DESC 
            LIMIT 1
        `, [consumer.id]);

        if (bookings.length === 0) {
            console.log('No bookings found for this consumer.');
        } else {
            const booking = bookings[0];
            console.log('Latest Booking:', booking);

            // 3. Check for existing reviews
            const [reviews] = await connection.execute('SELECT * FROM reviews WHERE booking_id = ?', [booking.id]);
            console.log('Existing Reviews for this booking:', reviews);
        }

        await connection.end();
    } catch (error) {
        console.error('Error debugging:', error);
    }
}

debugReviewIssue();
