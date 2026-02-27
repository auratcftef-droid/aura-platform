import { prisma } from './src/config/database';
import VoiceSimulationService from './src/services/voiceSimulationService';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function testRescheduleEmail() {
  console.log('🧪 Testing reschedule email function...\n');

  try {
    // Find a recent simulation to test with
    const simulation = await prisma.voiceSimulation.findFirst({
      where: {
        status: { in: ['SCHEDULED', 'EXPIRED'] }
      },
      orderBy: {
        createdAt: 'desc'
      },
      include: {
        // We need userId to get user email
      }
    });

    if (!simulation) {
      console.error('❌ No simulation found to test with');
      process.exit(1);
    }

    console.log('📋 Found simulation:', {
      id: simulation.id,
      userId: simulation.userId,
      status: simulation.status,
      scheduledDate: simulation.scheduledDate
    });

    // Get user to verify email
    const user = await prisma.user.findUnique({
      where: { id: simulation.userId },
      select: { email: true, firstName: true }
    });

    console.log('👤 User:', {
      email: user?.email,
      firstName: user?.firstName
    });

    if (!user) {
      console.error('❌ User not found');
      process.exit(1);
    }

    console.log('\n📤 Calling sendReschedulingEmail directly...\n');

    // Call the private method using a workaround - we'll test the rescheduleSimulation instead
    const newDate = new Date();
    newDate.setHours(newDate.getHours() + 1); // 1 hour from now

    console.log('📅 Rescheduling to:', newDate.toISOString());
    console.log('\n');

    const result = await VoiceSimulationService.rescheduleSimulation(
      simulation.id,
      simulation.userId,
      newDate,
      undefined, // voicePreference
      'fr'
    );

    console.log('\n═══════════════════════════════════════════');
    console.log('✅ RESCHEDULE COMPLETED');
    console.log('✅ Result:', result?.id);
    console.log('═══════════════════════════════════════════\n');

    // Check if email was sent by looking at logs
    console.log('📧 Check the logs above for email sending status');
    console.log('📧 Expected email to:', user.email);

    process.exit(0);
  } catch (error: any) {
    console.error('\n❌ ERROR:');
    console.error('Error message:', error?.message);
    console.error('Error name:', error?.name);
    console.error('Error code:', error?.code);
    console.error('Error stack:', error?.stack);
    console.error('\n');
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

testRescheduleEmail();

