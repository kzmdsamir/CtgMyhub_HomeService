const mysql = require('mysql2/promise');

async function checkProvidersTable() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'remoteuser',
        password: 'remotepass123',
        database: 'service_marketplace'
    });

    try {
        // Show providers table structure
        const [columns] = await connection.query('SHOW COLUMNS FROM providers');
        console.log('📋 Providers table structure:');
        console.table(columns);

        // Show sample provider data
        const [providers] = await connection.query('SELECT * FROM providers LIMIT 3');
        console.log('\n👤 Sample provider data:');
        console.table(providers);

    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await connection.end();
    }
}

checkProvidersTable();
