const mysql = require('mysql2/promise');

const dbConfig = {
    host: 'localhost',
    user: 'remoteuser',
    password: 'remotepass123',
    database: 'service_marketplace'
};

async function clearReview() {
    try {
        const connection = await mysql.createConnection(dbConfig);
        await connection.execute('DELETE FROM reviews WHERE booking_id = 8');
        console.log('Cleared reviews for booking 8');
        await connection.end();
    } catch (error) {
        console.error('Error clearing reviews:', error);
    }
}

clearReview();
