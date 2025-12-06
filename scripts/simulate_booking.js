const { createPool } = require('mysql2/promise');

async function simulateBooking() {
    const pool = createPool({
        host: 'localhost',
        user: 'remoteuser',
        password: 'remotepass123',
        database: 'service_marketplace',
        port: 3306
    });

    try {
        console.log('--- Simulating Booking Creation ---');

        // 1. Get Customer ID (emon)
        const [customers] = await pool.query('SELECT id FROM users WHERE phone = ?', ['+8801884382431']);
        if (customers.length === 0) throw new Error('Customer not found');
        const userId = customers[0].id;

        // 2. Get Provider ID (salman)
        const [providers] = await pool.query('SELECT id FROM providers WHERE user_id = (SELECT id FROM users WHERE phone = ?)', ['+8801949707100']);
        if (providers.length === 0) throw new Error('Provider not found');
        const providerId = providers[0].id;

        // 3. Get Service ID
        const [services] = await pool.query('SELECT service_id, price_per_hour FROM provider_services WHERE provider_id = ? LIMIT 1', [providerId]);
        if (services.length === 0) throw new Error('Service not found');
        const serviceId = services[0].service_id;
        const price = services[0].price_per_hour;

        // 4. Insert Booking
        const bookingData = {
            user_id: userId,
            provider_id: providerId,
            service_id: serviceId,
            date: new Date().toISOString().split('T')[0],
            hours: 2,
            tasks: 'Test Booking via Script',
            customer_mobile: '+8801884382431',
            service_area: 'Test Area',
            customer_address: 'Test Address',
            total_amount: price * 2,
            status: 'requested'
        };

        const [result] = await pool.query(`
      INSERT INTO bookings (
        user_id, provider_id, service_id, date, hours, tasks, 
        customer_mobile, service_area, customer_address,
        total_amount, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
            bookingData.user_id,
            bookingData.provider_id,
            bookingData.service_id,
            bookingData.date,
            bookingData.hours,
            bookingData.tasks,
            bookingData.customer_mobile,
            bookingData.service_area,
            bookingData.customer_address,
            bookingData.total_amount,
            bookingData.status
        ]);

        console.log('Booking Inserted! ID:', result.insertId);

        // 5. Insert Transaction
        await pool.query(`
      INSERT INTO transactions (booking_id, amount, status)
      VALUES (?, ?, 'holding')
    `, [result.insertId, bookingData.total_amount]);

        console.log('Transaction Created!');

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await pool.end();
    }
}

simulateBooking();
