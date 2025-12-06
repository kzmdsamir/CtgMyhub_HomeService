const { createConnection } = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function runMigration() {
    const connection = await createConnection({
        host: 'localhost',
        user: 'remoteuser',
        password: 'remotepass123',
        database: 'service_marketplace',
        multipleStatements: true
    });

    try {
        const sql = fs.readFileSync(
            path.join(__dirname, '..', 'database', 'migrations', '001_add_messages_table.sql'),
            'utf8'
        );

        await connection.query(sql);
        console.log('✅ Messages table created successfully!');
    } catch (error) {
        console.error('Error running migration:', error);
    } finally {
        await connection.end();
    }
}

runMigration();
