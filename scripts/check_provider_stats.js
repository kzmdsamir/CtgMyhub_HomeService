const mysql = require('mysql2/promise');

const dbConfig = {
    host: 'localhost',
    user: 'remoteuser',
    password: 'remotepass123',
    database: 'service_marketplace'
};

const PROVIDER_ID = 2; // The provider for booking 8

async function checkProviderStats() {
    try {
        const connection = await mysql.createConnection(dbConfig);
        const [providers] = await connection.execute('SELECT rating, jobs_done FROM providers WHERE id = ?', [PROVIDER_ID]);

        console.log('Provider Stats:', providers[0]);

        // Also check raw reviews count to verify
        const [reviews] = await connection.execute(`
            SELECT COUNT(*) as count, AVG(r.rating) as avg 
            FROM reviews r 
            JOIN bookings b ON r.booking_id = b.id 
            WHERE b.provider_id = ?
        `, [PROVIDER_ID]);

        console.log('Actual Review Calc:', reviews[0]);

        await connection.end();
    } catch (error) {
        console.error('Error checking stats:', error);
    }
}

checkProviderStats();
