const mysql = require('mysql2/promise');
require('dotenv').config();

// Parse MySQL connection string logic (copied from lib/db.ts)
function parseConnectionString(url) {
    const cleanUrl = url.replace(/^mysql\+mysqlconnector:\/\//, '').replace(/^mysql:\/\//, '');
    const match = cleanUrl.match(/^([^:]+):([^@]+)@([^:]+):(\d+)\/(.+)$/) ||
        cleanUrl.match(/^([^:]+):([^@]+)@([^:]+):(\d+)$/) ||
        cleanUrl.match(/^([^:]+):([^@]+)@([^\/]+)\/(.+)$/) ||
        cleanUrl.match(/^([^:]+):([^@]+)@(.+)$/);

    if (!match) throw new Error('Invalid DATABASE_URL format');

    return {
        user: match[1],
        password: match[2],
        host: match[3],
        port: match[4] ? parseInt(match[4], 10) : 3306,
        database: match[5] || 'service_marketplace'
    };
}

async function migrate() {
    if (!process.env.DATABASE_URL) {
        console.error('DATABASE_URL is missing in .env');
        return;
    }

    const config = parseConnectionString(process.env.DATABASE_URL);
    const pool = mysql.createPool(config);

    try {
        console.log('Attempting to remove unique constraint from provider_services...');
        try {
            await pool.query('ALTER TABLE provider_services DROP INDEX unique_provider_service');
            console.log('✅ Successfully dropped index "unique_provider_service"');
        } catch (error) {
            // Check for "check that column/key exists" error (MySQL 1091) or similar
            console.log('Error dropping index (might not exist):', error.message);
        }
    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await pool.end();
    }
}

migrate();
