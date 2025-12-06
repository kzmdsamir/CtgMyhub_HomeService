const fetch = require('node-fetch');

async function testMessaging() {
    console.log('Testing messaging system...\n');

    // Test 1: Check if we can fetch messages for a booking
    console.log('1. Testing GET /api/messages...');
    try {
        const response = await fetch('http://localhost:3000/api/messages?bookingId=1');
        const data = await response.json();
        console.log('✅ GET messages:', data);
    } catch (error) {
        console.error('❌ GET messages failed:', error.message);
    }

    console.log('\n');
}

testMessaging();
