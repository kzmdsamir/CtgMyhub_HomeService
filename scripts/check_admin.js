const mysql = require('mysql2/promise');

async function checkAdminData() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'remoteuser',
        password: 'remotepass123',
        database: 'service_marketplace'
    });

    try {
        // Check bookings count
        const [bookings] = await connection.query('SELECT COUNT(*) as count FROM bookings');
        console.log('📊 Total bookings:', bookings[0].count);

        // Check admin users
        const [admins] = await connection.query(
            'SELECT id, name, phone, role FROM users WHERE role = ?',
            ['admin']
        );
        console.log('\n👤 Admin users:', admins.length);
        admins.forEach(admin => {
            console.log(`  - ${admin.name} (phone: ${admin.phone || 'N/A'})`);
        });

        // Check recent bookings with provider info
        const [recentBookings] = await connection.query(`
      SELECT 
        b.id,
        u.name as customer,
        s.name as service,
        p.business_name as provider,
        b.status,
        b.total_amount
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN services s ON b.service_id = s.id
      JOIN providers p ON b.provider_id = p.id
      ORDER BY b.created_at DESC
      LIMIT 5
    `);

        console.log('\n📋 Recent bookings:');
        if (recentBookings.length === 0) {
            console.log('  No bookings found');
        } else {
            console.table(recentBookings);
        }

    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await connection.end();
    }
}

checkAdminData();
