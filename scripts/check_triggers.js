const mysql = require('mysql2/promise');

const dbConfig = {
    host: 'localhost',
    user: 'remoteuser',
    password: 'remotepass123',
    database: 'service_marketplace'
};

async function listTriggers() {
    try {
        const connection = await mysql.createConnection(dbConfig);
        const [triggers] = await connection.execute("SHOW TRIGGERS LIKE 'reviews'");
        console.log('Triggers on reviews table:');
        triggers.forEach(t => console.log(`- ${t.Trigger} (Action: ${t.Timing} ${t.Event})`));
        await connection.end();
    } catch (error) {
        console.error('Error listing triggers:', error);
    }
}

listTriggers();
