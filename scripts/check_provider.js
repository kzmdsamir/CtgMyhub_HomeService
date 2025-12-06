const { createPool } = require('mysql2/promise');

async function checkProvider() {
    // Hardcoded credentials from .env output for debugging
    const pool = createPool({
        host: 'localhost',
        user: 'remoteuser',
        password: 'remotepass123',
        database: 'service_marketplace',
        port: 3306
    });

    try {
        console.log('Checking user +8801949707100...');
        const [users] = await pool.query('SELECT id, name, phone, role FROM users WHERE phone = ?', ['+8801949707100']);
        console.log('User:', users);

        if (users.length > 0) {
            const [providers] = await pool.query('SELECT * FROM providers WHERE user_id = ?', [users[0].id]);
            console.log('Provider:', providers);

            if (providers.length > 0) {
                const [services] = await pool.query('SELECT * FROM provider_services WHERE provider_id = ?', [providers[0].id]);
                console.log('Services:', services);
            } else {
                console.log('User exists but is NOT a provider in the providers table.');
            }
        } else {
            console.log('User not found.');
        }
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await pool.end();
    }
}

checkProvider();
