const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkProvider() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            port: parseInt(process.env.DB_PORT || '3306')
        });

        console.log('Connected to database');

        const [rows] = await connection.execute(
            'SELECT * FROM providers WHERE id = ?',
            [2]
        );

        console.log('Provider 2:', rows);

        const [allProviders] = await connection.execute('SELECT id, user_id FROM providers LIMIT 5');
        console.log('Some providers:', allProviders);

        await connection.end();
    } catch (error) {
        console.error('Error:', error);
    }
}

checkProvider();
