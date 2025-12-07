const mysql = require('mysql2/promise');

const dbConfig = {
    host: 'localhost',
    user: 'remoteuser',
    password: 'remotepass123',
    database: 'service_marketplace'
};

const CONSUMER_PHONE = '+8801456782345';
const PROVIDER_ID = 2; // Assuming provider with ID 2 exists (from previous checks)
const SERVICE_ID = 1;  // Assuming service with ID 1 exists

async function createTestBooking() {
    try {
        const connection = await mysql.createConnection(dbConfig);

        // 1. Get Consumer ID
        const [users] = await connection.execute('SELECT id FROM users WHERE phone = ?', [CONSUMER_PHONE]);
        if (users.length === 0) {
            console.log('Consumer not found!');
            return;
        }
        const consumerId = users[0].id;

        // 2. Insert Completed Booking
        const [result] = await connection.execute(`
            INSERT INTO bookings 
            (user_id, provider_id, service_id, date, status, total_amount, hours, tasks, created_at, updated_at)
            VALUES (?, ?, ?, NOW(), 'completed', 1500, 3, 'Test Task', NOW(), NOW())
        `, [consumerId, PROVIDER_ID, SERVICE_ID]);

        console.log('Created test booking with ID:', result.insertId);

        await connection.end();
    } catch (error) {
        console.error('Error creating booking:', error);
    }
}

createTestBooking();
