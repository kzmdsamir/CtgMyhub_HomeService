const mysql = require('mysql2/promise');

const dbConfig = {
    host: 'localhost',
    user: 'remoteuser',
    password: 'remotepass123',
    database: 'service_marketplace'
};

const USER_ID = 15; // Consumer ID
const BOOKING_ID = 8;
const RATING = 5;
const COMMENT = "Deep dive debug";

async function simulateReviewSubmission() {
    console.log('Starting simulation...');
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        console.log('Connected to DB');

        // 1. Check booking
        const [bookingResult] = await connection.execute(`
            SELECT b.*, b.user_id, b.status
            FROM bookings b
            WHERE b.id = ?
        `, [BOOKING_ID]);

        if (bookingResult.length === 0) throw new Error('Booking not found');
        const booking = bookingResult[0];
        console.log('Booking found:', booking.id, booking.status);

        if (booking.user_id !== USER_ID) throw new Error('Unauthorized user');
        if (booking.status !== 'completed') throw new Error('Booking not completed');

        // 2. Check existing review
        const [existingReview] = await connection.execute(`
            SELECT id FROM reviews WHERE booking_id = ?
        `, [BOOKING_ID]);

        if (existingReview.length > 0) {
            console.log('Review already exists, deleting for test...');
            await connection.execute('DELETE FROM reviews WHERE booking_id = ?', [BOOKING_ID]);
        }

        // 3. Insert Review
        console.log('Inserting review...');
        await connection.execute(`
            INSERT INTO reviews (booking_id, rating, comment)
            VALUES (?, ?, ?)
        `, [BOOKING_ID, RATING, COMMENT]);
        console.log('Review inserted');

        // 4. Update Provider Stats (The logic I added)
        console.log('Calculating stats...');
        // Note: provider_id in bookings table might be camelCase or snake_case? 
        // In the API I used `booking.provider_id`. Ideally it should be `provider_id`.
        // Let's check what `booking` object actually has.
        console.log('Booking keys:', Object.keys(booking));

        const [ratingStats] = await connection.execute(`
            SELECT 
                COUNT(*) as count, 
                AVG(r.rating) as avg_rating
            FROM reviews r
            JOIN bookings b ON r.booking_id = b.id
            WHERE b.provider_id = ?
        `, [booking.provider_id]);

        console.log('Stats Result:', ratingStats[0]);
        const { count, avg_rating } = ratingStats[0];

        console.log('Updating provider...');
        await connection.execute(`
            UPDATE providers 
            SET rating = ?, jobs_done = ?
            WHERE id = ?
        `, [avg_rating || 0, count || 0, booking.provider_id]);

        console.log('Provider updated successfully.');

    } catch (error) {
        console.error('CRITICAL ERROR:', error);
    } finally {
        if (connection) await connection.end();
    }
}

simulateReviewSubmission();
