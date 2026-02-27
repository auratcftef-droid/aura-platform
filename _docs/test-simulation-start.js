// Test script to start a voice simulation
const axios = require('axios');

const BACKEND_URL = 'http://localhost:3001';
const TEST_USER_EMAIL = 'test@example.com'; // Change to your test user email
const TEST_PASSWORD = 'test123'; // Change to your test password

async function testSimulationStart() {
  try {
    console.log('🧪 Testing Voice Simulation Start...\n');

    // Step 1: Login to get token
    console.log('1. Logging in...');
    const loginResponse = await axios.post(`${BACKEND_URL}/api/auth/login`, {
      email: TEST_USER_EMAIL,
      password: TEST_PASSWORD
    });

    if (!loginResponse.data.success) {
      console.error('❌ Login failed:', loginResponse.data);
      return;
    }

    const token = loginResponse.data.data.accessToken;
    console.log('✅ Login successful\n');

    // Step 2: Book a simulation
    console.log('2. Booking a simulation...');
    const now = new Date();
    const scheduledDate = new Date(now.getTime() + 5 * 1000); // 5 seconds from now

    const bookResponse = await axios.post(
      `${BACKEND_URL}/api/voice-simulation/book`,
      {
        bookingType: 'AUTO',
        preferredDates: [scheduledDate.toISOString()],
        voicePreference: 'FEMALE'
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (!bookResponse.data.success) {
      console.error('❌ Booking failed:', bookResponse.data);
      return;
    }

    const simulationId = bookResponse.data.data.simulation.id;
    console.log(`✅ Simulation booked: ${simulationId}\n`);

    // Step 3: Wait a moment for simulation to be ready
    console.log('3. Waiting 2 seconds...');
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Step 4: Start the simulation
    console.log('4. Starting simulation...');
    const startResponse = await axios.post(
      `${BACKEND_URL}/api/voice-simulation/start/${simulationId}`,
      {},
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('\n📊 RESULTS:');
    console.log('Status:', startResponse.status);
    console.log('Response:', JSON.stringify(startResponse.data, null, 2));

    if (startResponse.data.success) {
      console.log('\n✅ SUCCESS: Simulation started!');
      console.log('Assistant ID:', startResponse.data.data?.assistantId);
      console.log('Call ID:', startResponse.data.data?.callId);
    } else {
      console.log('\n❌ FAILED: Simulation start failed');
      console.log('Error:', startResponse.data.message);
    }

  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Response:', JSON.stringify(error.response.data, null, 2));
    }
    if (error.stack) {
      console.error('\nStack:', error.stack);
    }
  }
}

testSimulationStart();

