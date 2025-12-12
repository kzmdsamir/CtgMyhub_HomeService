const { createPool } = require('mysql2/promise');
require('dotenv').config({ path: '.env.local' });

async function migrate() {
    const pool = createPool({
        host: process.env.DB_HOST || '127.0.0.1',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'password',
        database: process.env.DB_NAME || 'service_marketplace',
    });

    try {
        console.log('Attempting to remove unique constraint from provider_services...');

        // Attempt to drop the specific unique index
        // Note: The index name 'unique_provider_service' comes from the error message provided by the user
        try {
            await pool.query('ALTER TABLE provider_services DROP INDEX unique_provider_service');
            console.log('✅ Successfully dropped index "unique_provider_service"');
        } catch (error) {
            if (error.code === 'ER_CANT_DROP_FIELD_OR_KEY') {
                console.log('⚠️ Index "unique_provider_service" does not exist or has already been dropped.');
            } else {
                throw error;
            }
        }

    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await pool.end();
    }
}

migrate();
