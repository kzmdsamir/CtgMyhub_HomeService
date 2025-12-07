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
        const [columns] = await connection.execute(`SHOW COLUMNS FROM reviews`);
        console.log(JSON.stringify(columns, null, 2));
        await connection.end();
    } catch (error) {
        console.error('Error checking schema:', error);
    }
}

checkReviewsTable();
