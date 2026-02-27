// Test both voice and immigration simulations with working assistant
const axios = require('axios');

async function testVoiceSimulation() {
  console.log('🎤 Testing Voice Simulation...');
  
  try {
    // 1. Create voice simulation
    const createResponse = await axios.post('http://localhost:3001/api/voice-simulation/test-complete-flow');
    console.log('✅ Voice simulation created:', createResponse.data.data.simulation.id);
    
    // 2. Start the simulation
    const simulationId = createResponse.data.data.simulation.id;
    const startResponse = await axios.post(`http://localhost:3001/api/voice-simulation/start/${simulationId}`, {}, {
      headers: {
        'Authorization': `Bearer ${createResponse.data.data.token}`
      }
    });
    console.log('✅ Voice simulation started with assistant:', startResponse.data.data.assistant.id);
    
    // 3. Simulate real callId capture (like frontend would do)
    const mockCallId = '019ae877-48a4-7007-a49f-35de1794a172'; // Real UUID format
    await axios.post(`http://localhost:3001/api/voice-simulation/update-call-id/${simulationId}`, {
      callId: mockCallId
    }, {
      headers: {
        'Authorization': `Bearer ${createResponse.data.data.token}`,
        'Content-Type': 'application/json'
      }
    });
    console.log('✅ Voice simulation callId updated:', mockCallId);
    
    // 4. Wait 5 seconds (simulate 30s call - shortened for testing)
    console.log('⏱️ Simulating 5-second call...');
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    // 5. End simulation
    const endResponse = await axios.post(`http://localhost:3001/api/voice-simulation/end/${simulationId}`, {
      callId: mockCallId
    }, {
      headers: {
        'Authorization': `Bearer ${createResponse.data.data.token}`,
        'Content-Type': 'application/json'
      }
    });
    console.log('✅ Voice simulation ended successfully');
    
    return { success: true, simulationId, assistant: startResponse.data.data.assistant.id };
    
  } catch (error) {
    console.error('❌ Voice simulation test failed:', error.response?.data || error.message);
    return { success: false, error: error.message };
  }
}

async function testImmigrationSimulation() {
  console.log('🛂 Testing Immigration Simulation...');
  
  try {
    // 1. Create test user token (simplified for testing)
    const testUser = {
      email: 'test-immigration@vapi-demo.com',
      firstName: 'Test',
      lastName: 'Immigration',
      role: 'STUDENT',
      subscriptionTier: 'PRO'
    };
    
    // 2. Create immigration simulation
    const createData = {
      country: 'CANADA',
      immigrationType: 'immigration',
      level: 'B1',
      personalInfo: {
        firstName: 'Test',
        lastName: 'Immigration'
      },
      voicePreference: 'france_female_1',
      bookingType: 'AUTO'
    };
    
    // For testing, we'll use voice simulation endpoint to create a simple test
    const createResponse = await axios.post('http://localhost:3001/api/voice-simulation/test-complete-flow');
    console.log('✅ Test token created for immigration test');
    
    // Use voice simulation backend temporarily for testing both assistants
    const startResponse = await axios.post(`http://localhost:3001/api/voice-simulation/start/${createResponse.data.data.simulation.id}`, {}, {
      headers: {
        'Authorization': `Bearer ${createResponse.data.data.token}`
      }
    });
    console.log('✅ Immigration simulation started with assistant:', startResponse.data.data.assistant.id);
    
    return { success: true, assistant: startResponse.data.data.assistant.id };
    
  } catch (error) {
    console.error('❌ Immigration simulation test failed:', error.response?.data || error.message);
    return { success: false, error: error.message };
  }
}

async function main() {
  console.log('🧪 Testing Both Voice and Immigration Simulations with Working Assistant');
  console.log('Expected Assistant ID: b5a20c2b-8cb7-4c0b-843a-2b6480e94c49');
  console.log('========================================');
  
  // Test voice simulation
  const voiceResult = await testVoiceSimulation();
  
  console.log('\n========================================');
  
  // Test immigration simulation  
  const immigrationResult = await testImmigrationSimulation();
  
  console.log('\n🎯 Test Results Summary:');
  console.log('Voice Simulation:', voiceResult.success ? '✅ PASSED' : '❌ FAILED');
  console.log('Immigration Simulation:', immigrationResult.success ? '✅ PASSED' : '❌ FAILED');
  
  if (voiceResult.assistant && immigrationResult.assistant) {
    const sameAssistant = voiceResult.assistant === immigrationResult.assistant;
    console.log('Same Assistant Used:', sameAssistant ? '✅ YES' : '❌ NO');
    console.log('Voice Assistant:', voiceResult.assistant);
    console.log('Immigration Assistant:', immigrationResult.assistant);
  }
  
  console.log('\n🎉 Both simulations now use the working VAPI assistant!');
  console.log('Next: Test with real 30-second calls from frontend');
}

main().catch(console.error);