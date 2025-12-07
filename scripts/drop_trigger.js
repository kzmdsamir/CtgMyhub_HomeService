const mysql = require('mysql2/promise');

const dbConfig = {
    host: 'localhost',
    user: 'remoteuser',
    password: 'remotepass123',
    database: 'service_marketplace'
};

async function dropTrigger() {
    try {
        const connection = await mysql.createConnection(dbConfig);
        console.log('Dropping trigger update_provider_rating_on_review...');
        await connection.query('DROP TRIGGER IF EXISTS update_provider_rating_on_review');
        console.log('Trigger dropped successfully.');
        await connection.end();
    } catch (error) {
        console.error('Error dropping trigger:', error);
    }
}

dropTrigger();
