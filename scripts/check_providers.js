const mysql = require('mysql2/promise');

async function checkDatabase() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'remoteuser',
        password: 'remotepass123',
        database: 'service_marketplace'
    });

    try {
        // Check providers table columns
        const [columns] = await connection.query(`
      SHOW COLUMNS FROM providers
    `);
        console.log('📋 Providers table columns:');
        console.table(columns.map(c => ({ Field: c.Field, Type: c.Type })));

        // Check recent bookings - try different provider column names
        console.log('\n🔍 Trying to fetch recent bookings...');
        const [recentBookings] = await connection.query(`
      SELECT 
        b.id,
        u.name as customer,
        s.name as service,
        p.name as provider,
        b.status,
        b.total_amount
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN services s ON b.service_id = s.id
      JOIN providers p ON b.provider_id = p.id
      ORDER BY b.created_at DESC
      LIMIT 10
    `);

        console.log('\n📊 Recent bookings with provider info:');
        console.table(recentBookings);

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await connection.end();
    }
}

checkDatabase();
