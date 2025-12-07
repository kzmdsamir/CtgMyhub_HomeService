const mysql = require('mysql2/promise');

const dbConfig = {
    host: 'localhost',
    user: 'remoteuser',
    password: 'remotepass123',
    database: 'service_marketplace'
};

async function checkBookingsSchema() {
    try {
        const connection = await mysql.createConnection(dbConfig);
        const [columns] = await connection.execute('SHOW COLUMNS FROM bookings');
        console.log('Bookings Columns:', columns.map(c => c.Field));
        await connection.end();
    } catch (error) {
        console.error('Error checking schema:', error);
    }
}

checkBookingsSchema();
