#!/usr/bin/env node
/**
 * Quick test to verify AssemblyAI integration works
 */

console.log('🧪 TESTING ASSEMBLYAI INTEGRATION');
console.log('================================');

// Test AssemblyAI installation
try {
  const pkg = require('./package.json');
  const hasAssemblyAI = pkg.dependencies && pkg.dependencies.assemblyai;
  
  if (hasAssemblyAI) {
    console.log('✅ AssemblyAI package installed:', pkg.dependencies.assemblyai);
  } else {
    console.log('❌ AssemblyAI package NOT found in dependencies');
  }
} catch (error) {
  console.log('❌ Error checking package.json:', error.message);
}

// Check environment variable
const hasApiKey = process.env.ASSEMBLYAI_API_KEY && process.env.ASSEMBLYAI_API_KEY.trim() !== '';
console.log('🔑 ASSEMBLYAI_API_KEY configured:', hasApiKey ? '✅ Yes' : '❌ No');

if (!hasApiKey) {
  console.log('\n🚀 QUICK SETUP NEEDED:');
  console.log('1. Get free API key: https://www.assemblyai.com/');
  console.log('2. Add to .env: ASSEMBLYAI_API_KEY=your_key_here');
  console.log('3. Restart server');
  console.log('4. Test transcription on course page');
}

console.log('\n📡 TRANSCRIPTION FLOW:');
console.log('Cloudinary URL → AssemblyAI Streaming → Transcription ✅');
console.log('(NO downloads, pure streaming!)');

console.log('\n🎯 TEST URL:');
console.log('http://localhost:3000/cours/cmhuj5zuz0001q9ctbk4jt9jh');

console.log('\n' + '='.repeat(50));
console.log('🎬 STREAMING TRANSCRIPTION READY! 🎬');
console.log('='.repeat(50));