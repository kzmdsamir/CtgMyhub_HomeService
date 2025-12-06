const { createPool } = require('mysql2/promise');

async function verifySystemState() {
    const pool = createPool({
        host: 'localhost',
        user: 'remoteuser',
        password: 'remotepass123',
        database: 'service_marketplace',
        port: 3306
    });

    try {
        console.log('--- Verifying Customer ---');
        const [customers] = await pool.query('SELECT id, name, phone, role FROM users WHERE phone LIKE ?', ['%1884382431']);
        console.log(customers);

        console.log('\n--- Verifying Provider ---');
        const [providers] = await pool.query('SELECT u.id as user_id, u.name, u.phone, p.id as provider_id FROM users u JOIN providers p ON u.id = p.user_id WHERE u.phone LIKE ?', ['%1949707100']);
        console.log(providers);

        console.log('\n--- Recent Bookings (Last 5) ---');
        const [bookings] = await pool.query('SELECT id, user_id, provider_id, service_id, status, created_at, total_amount FROM bookings ORDER BY id DESC LIMIT 5');
        console.log(bookings);

        console.log('\n--- Recent Transactions (Last 5) ---');
        const [transactions] = await pool.query('SELECT * FROM transactions ORDER BY id DESC LIMIT 5');
        console.log(transactions);

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await pool.end();
    }
}

verifySystemState();
