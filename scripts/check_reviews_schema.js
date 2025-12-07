const mysql = require('mysql2/promise');

const dbConfig = {
    host: 'localhost',
    user: 'remoteuser',
    password: 'remotepass123',
    database: 'service_marketplace'
};

async function checkReviewsTable() {
    try {
        const connection = await mysql.createConnection(dbConfig);
        const [rows] = await connection.execute(`
            SELECT TABLE_NAME 
            FROM information_schema.TABLES 
            WHERE TABLE_SCHEMA = 'service_marketplace' 
            AND TABLE_NAME = 'reviews';
        `);

        if (rows.length > 0) {
            console.log('Reviews table exists.');
            const [columns] = await connection.execute(`SHOW COLUMNS FROM reviews`);
            console.log('Columns:', columns);
        } else {
            console.log('Reviews table does NOT exist.');
        }

        await connection.end();
    } catch (error) {
        console.error('Error checking schema:', error);
    }
}

checkReviewsTable();
