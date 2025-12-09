const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkSchema() {
    try {
        const connection = await mysql.createConnection(process.env.DATABASE_URL);
        console.log('Connected to DB');

        const [rows] = await connection.execute("SHOW COLUMNS FROM messages");
        console.log('Columns in messages table:', rows);

        await connection.end();
    } catch (error) {
        console.error('Error:', error);
    }
}

checkSchema();
