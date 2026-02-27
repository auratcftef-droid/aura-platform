import { EmailService } from './src/services/emailService';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function testEmail() {
  console.log('🧪 Testing email service...\n');
  
  // Test email data
  const testEmailData = {
    firstName: 'Test User',
    email: 'ngon.pericles@ictuniversity.edu.cm',
    scheduledDate: new Date(),
    voicePreference: 'Voix féminine',
    duration: '5 minutes',
    simulationId: 'test-simulation-id',
    accessUrl: 'http://localhost:3000/simulation-vocale/test-id?token=test-token'
  };

  console.log('📧 Email data:', {
    to: testEmailData.email,
    firstName: testEmailData.firstName,
    scheduledDate: testEmailData.scheduledDate.toISOString()
  });

  console.log('\n📤 Attempting to send email...\n');

  try {
    const result = await EmailService.sendVoiceSimulationReschedulingEmail(testEmailData);
    
    console.log('\n═══════════════════════════════════════════');
    if (result) {
      console.log('✅ EMAIL SENT SUCCESSFULLY!');
      console.log('✅ Result:', result);
    } else {
      console.log('❌ EMAIL FAILED - Service returned false');
      console.log('❌ Result:', result);
    }
    console.log('═══════════════════════════════════════════\n');
    
    process.exit(result ? 0 : 1);
  } catch (error: any) {
    console.error('\n❌ ERROR SENDING EMAIL:');
    console.error('Error message:', error?.message);
    console.error('Error name:', error?.name);
    console.error('Error code:', error?.code);
    console.error('Error stack:', error?.stack);
    console.error('\n');
    process.exit(1);
  }
}

testEmail();

