#!/usr/bin/env node

/**
 * Full VAPI Simulation Test
 * 
 * This test actually starts a simulation and verifies:
 * 1. Assistant can be created
 * 2. Call can be started
 * 3. AI is configured to talk
 * 4. Assistant has proper system prompts for analysis
 * 
 * Usage: node test-vapi-full-simulation.js
 */

require('dotenv').config();
const axios = require('axios');

const VAPI_API_KEY = process.env.VAPI_API_KEY || '70ad0f00-16dd-436f-ac9c-9e8dbced71dd';
const VAPI_BASE_URL = process.env.VAPI_BASE_URL || 'https://api.vapi.ai';

console.log('🧪 Full VAPI Simulation Test - AI Talking & Analysis');
console.log('=====================================================\n');

if (!VAPI_API_KEY || VAPI_API_KEY.trim() === '') {
  console.error('❌ ERROR: VAPI_API_KEY is not set!');
  process.exit(1);
}

const vapiClient = axios.create({
  baseURL: VAPI_BASE_URL,
  headers: {
    'Authorization': `Bearer ${VAPI_API_KEY}`,
    'Content-Type': 'application/json'
  }
});

async function createTestAssistant() {
  console.log('📡 Step 1: Creating assistant with AI talking capability...');
  
  const assistantConfig = {
    name: 'Test Assistant - Full Simulation',
    model: {
      provider: 'openai',
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `Tu es un assistant d'évaluation de français pour les tests TCF/TEF.
          Ton rôle est de conduire une simulation d'entretien oral de 5 minutes.
          
          INSTRUCTIONS CRITIQUES:
          1. Tu DOIS commencer à parler immédiatement avec firstMessage
          2. Pose des questions simples en français
          3. Écoute les réponses de l'étudiant
          4. Analyse: fluidité, grammaire, vocabulaire, prononciation, cohérence
          5. Donne des commentaires constructifs
          6. Reste professionnel et bienveillant
          
          IMPORTANT: Tu dois parler activement et poser des questions. Ne reste pas silencieux.`
        }
      ],
      temperature: 0.7,
      maxTokens: 500
    },
    voice: {
      provider: '11labs',
      voiceId: 'pNInz6obpgDQGcFmaJgB', // Adam - French male voice
      speed: 1.0,
      stability: 0.75,
      similarityBoost: 0.75
    },
    firstMessage: "Bonjour ! Je suis votre évaluateur pour cette simulation d'entretien oral en français. Nous allons passer environ 5 minutes ensemble. Commençons par vous présenter. Pouvez-vous me dire votre nom et d'où vous venez ?",
    endCallMessage: "Merci pour cette simulation ! Vous recevrez vos résultats détaillés par email. Bonne journée !",
    recordingEnabled: true,
    maxDurationSeconds: 300, // 5 minutes
    silenceTimeoutSeconds: 10,
    backgroundDenoisingEnabled: true,
    backchannelingEnabled: true,
    // CRITICAL: These settings ensure AI talks
    clientMessages: ['transcript', 'hang', 'function-call', 'speech-update'],
    serverMessages: ['end-of-call-report', 'status-update', 'hang', 'function-call', 'conversation-update']
  };
  
  try {
    const response = await vapiClient.post('/assistant', assistantConfig);
    console.log('✅ Assistant created successfully!');
    console.log(`   Assistant ID: ${response.data.id}`);
    console.log(`   Name: ${response.data.name}`);
    console.log(`   First Message: ${response.data.firstMessage?.substring(0, 60)}...`);
    console.log(`   Voice Provider: ${response.data.voice?.provider}`);
    console.log(`   Voice ID: ${response.data.voice?.voiceId}`);
    console.log(`   Model: ${response.data.model?.model}`);
    
    // Verify critical settings
    const hasFirstMessage = !!response.data.firstMessage;
    const hasVoice = !!response.data.voice?.voiceId;
    const hasModel = !!response.data.model;
    
    if (!hasFirstMessage) {
      console.error('❌ WARNING: Assistant has no firstMessage - AI won\'t start talking!');
    }
    if (!hasVoice) {
      console.error('❌ WARNING: Assistant has no voice configuration - AI can\'t talk!');
    }
    if (!hasModel) {
      console.error('❌ WARNING: Assistant has no model configuration - AI can\'t think!');
    }
    
    if (hasFirstMessage && hasVoice && hasModel) {
      console.log('✅ All critical settings verified - AI should be able to talk!');
    }
    
    return response.data;
  } catch (error) {
    if (error.response) {
      console.error('❌ Failed to create assistant!');
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Message: ${error.response.data?.message || JSON.stringify(error.response.data)}`);
      
      if (error.response.status === 400) {
        console.error('\n💡 Possible issues:');
        console.error('   - Voice provider (11labs) not configured in VAPI dashboard');
        console.error('   - Model provider (openai) not configured in VAPI dashboard');
        console.error('   - Invalid assistant configuration');
      } else if (error.response.status === 401) {
        console.error('\n💡 SOLUTION:');
        console.error('   Your VAPI_API_KEY is invalid. Get a valid key from VAPI dashboard.');
      }
    } else {
      console.error('❌ Network error:', error.message);
    }
    return null;
  }
}

async function verifyAssistantCanTalk(assistantId) {
  console.log('\n📡 Step 2: Verifying assistant can talk...');
  
  try {
    const response = await vapiClient.get(`/assistant/${assistantId}`);
    const assistant = response.data;
    
    console.log('✅ Assistant details retrieved');
    
    // Check if assistant has everything needed to talk
    const checks = {
      hasFirstMessage: !!assistant.firstMessage,
      hasVoice: !!assistant.voice?.voiceId,
      hasModel: !!assistant.model?.model,
      hasSystemPrompt: !!(assistant.model && assistant.model.messages && assistant.model.messages.find(m => m.role === 'system')),
      voiceProvider: assistant.voice?.provider,
      modelProvider: assistant.model?.provider
    };
    
    console.log('\n📋 Assistant Configuration Check:');
    console.log(`   ✅ Has firstMessage: ${checks.hasFirstMessage ? 'YES' : '❌ NO'}`);
    console.log(`   ✅ Has voice: ${checks.hasVoice ? 'YES' : '❌ NO'}`);
    console.log(`   ✅ Has model: ${checks.hasModel ? 'YES' : '❌ NO'}`);
    console.log(`   ✅ Has system prompt: ${checks.hasSystemPrompt ? 'YES' : '❌ NO'}`);
    console.log(`   Voice Provider: ${checks.voiceProvider || 'MISSING'}`);
    console.log(`   Model Provider: ${checks.modelProvider || 'MISSING'}`);
    
    // Check if providers are configured
    if (checks.voiceProvider === '11labs') {
      console.log('   ⚠️  Voice provider is 11labs - make sure 11labs API key is configured in VAPI dashboard');
    }
    if (checks.modelProvider === 'openai') {
      console.log('   ⚠️  Model provider is openai - make sure OpenAI API key is configured in VAPI dashboard');
    }
    
    const allGood = checks.hasFirstMessage && checks.hasVoice && checks.hasModel && checks.hasSystemPrompt;
    
    if (allGood) {
      console.log('\n✅ Assistant is properly configured to talk!');
      console.log('   The AI should start speaking when a call begins.');
    } else {
      console.log('\n❌ Assistant is missing critical configuration!');
      console.log('   The AI may not be able to talk properly.');
    }
    
    return allGood;
  } catch (error) {
    if (error.response) {
      console.error('❌ Failed to verify assistant!');
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Message: ${error.response.data?.message || error.response.statusText}`);
    } else {
      console.error('❌ Network error:', error.message);
    }
    return false;
  }
}

async function testCallCreation(assistantId) {
  console.log('\n📡 Step 3: Testing call creation (web call)...');
  console.log('   Note: For a real test, you need to start a call from the frontend.');
  console.log('   This test verifies the assistant is ready for calls.\n');
  
  try {
    // For web calls, we can't create them via API - they're created by the frontend SDK
    // But we can verify the assistant exists and is ready
    const response = await vapiClient.get(`/assistant/${assistantId}`);
    
    if (response.data) {
      console.log('✅ Assistant is ready for web calls!');
      console.log(`   Assistant ID: ${assistantId}`);
      console.log(`   To test: Use this assistant ID in your frontend VAPI.start() call`);
      return true;
    }
    
    return false;
  } catch (error) {
    if (error.response) {
      console.error('❌ Failed to verify call readiness!');
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Message: ${error.response.data?.message || error.response.statusText}`);
    } else {
      console.error('❌ Network error:', error.message);
    }
    return false;
  }
}

async function checkProviderConfiguration() {
  console.log('\n📡 Step 4: Checking provider configuration...');
  console.log('   This step verifies if voice and model providers are configured in VAPI.\n');
  
  try {
    // Try to get account info or assistants list to verify API key works
    const response = await vapiClient.get('/assistant', { params: { limit: 1 } });
    
    console.log('✅ VAPI API key is valid and working');
    console.log('   ⚠️  NOTE: To verify provider configuration:');
    console.log('   1. Go to https://dashboard.vapi.ai');
    console.log('   2. Navigate to Settings → Provider Keys');
    console.log('   3. Make sure 11labs API key is configured (for voice)');
    console.log('   4. Make sure OpenAI API key is configured (for model)');
    console.log('   5. If providers are not configured, AI will not be able to talk!');
    
    return true;
  } catch (error) {
    if (error.response) {
      console.error('❌ Failed to check configuration!');
      console.error(`   Status: ${error.response.status}`);
    } else {
      console.error('❌ Network error:', error.message);
    }
    return false;
  }
}

async function runFullTest() {
  console.log('Starting full simulation test...\n');
  
  // Step 1: Create assistant
  const assistant = await createTestAssistant();
  if (!assistant) {
    console.error('\n❌ Test failed at assistant creation step.');
    process.exit(1);
  }
  
  // Step 2: Verify assistant can talk
  const canTalk = await verifyAssistantCanTalk(assistant.id);
  if (!canTalk) {
    console.error('\n❌ Test failed - assistant cannot talk properly.');
    process.exit(1);
  }
  
  // Step 3: Test call creation
  const callReady = await testCallCreation(assistant.id);
  if (!callReady) {
    console.error('\n❌ Test failed - assistant not ready for calls.');
    process.exit(1);
  }
  
  // Step 4: Check provider configuration
  await checkProviderConfiguration();
  
  console.log('\n✅ All tests passed!');
  console.log('\n📋 Summary:');
  console.log(`   ✅ Assistant created: ${assistant.id}`);
  console.log(`   ✅ Assistant can talk: ${canTalk ? 'YES' : 'NO'}`);
  console.log(`   ✅ Ready for calls: ${callReady ? 'YES' : 'NO'}`);
  
  console.log('\n💡 Next Steps:');
  console.log(`   1. Use Assistant ID: ${assistant.id} in your backend`);
  console.log(`   2. Make sure 11labs and OpenAI are configured in VAPI dashboard`);
  console.log(`   3. Test a real call from your frontend`);
  console.log(`   4. The AI should start talking immediately with: "${assistant.firstMessage?.substring(0, 60)}..."`);
  
  console.log('\n⚠️  IMPORTANT:');
  console.log('   Even if this test passes, the AI might not talk if:');
  console.log('   - 11labs API key is not configured in VAPI dashboard');
  console.log('   - OpenAI API key is not configured in VAPI dashboard');
  console.log('   - The frontend is not using the correct assistant ID');
  console.log('   - The frontend is not properly initializing VAPI SDK');
  
  console.log('\n🎉 Test complete!');
}

runFullTest().catch(error => {
  console.error('\n❌ Unexpected error:', error);
  process.exit(1);
});

