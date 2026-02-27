const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function resetAllSimulations() {
  try {
    console.log('🧹 Starting complete database reset for all simulations...\n');

    // 1. Delete all AI Feedbacks (voice simulations) - must delete first due to foreign key
    console.log('📋 Deleting all AI Feedbacks (voice simulations)...');
    const deletedVoiceFeedbacks = await prisma.aIFeedback.deleteMany({});
    console.log(`✅ Deleted ${deletedVoiceFeedbacks.count} AI Feedbacks\n`);

    // 2. Delete all Voice Simulations
    console.log('🗣️ Deleting all Voice Simulations...');
    const deletedVoiceSims = await prisma.voiceSimulation.deleteMany({});
    console.log(`✅ Deleted ${deletedVoiceSims.count} Voice Simulations\n`);

    // 3. Delete all Immigration Simulations (feedback is stored in finalReport field, not separate table)
    console.log('✈️ Deleting all Immigration Simulations...');
    const deletedImmigrationSims = await prisma.immigrationSimulation.deleteMany({});
    console.log(`✅ Deleted ${deletedImmigrationSims.count} Immigration Simulations\n`);

    // 4. Delete all Simulation Bookings
    console.log('📅 Deleting all Simulation Bookings...');
    const deletedBookings = await prisma.simulationBooking.deleteMany({});
    console.log(`✅ Deleted ${deletedBookings.count} Simulation Bookings\n`);

    // 5. Delete all Test Attempts (these also count toward simulation limits)
    console.log('📝 Deleting all Test Attempts...');
    const deletedTestAttempts = await prisma.testAttempt.deleteMany({});
    console.log(`✅ Deleted ${deletedTestAttempts.count} Test Attempts\n`);

    // 6. Delete all old Simulation records (legacy model)
    console.log('🗑️ Deleting all legacy Simulation records...');
    const deletedLegacySims = await prisma.simulation.deleteMany({});
    console.log(`✅ Deleted ${deletedLegacySims.count} legacy Simulation records\n`);

    // 7. Reset subscription period start dates to current date (fresh start for billing periods)
    console.log('🔄 Resetting subscription period start dates...');
    const now = new Date();
    const updatedSubscriptions = await prisma.subscription.updateMany({
      where: {
        status: 'ACTIVE'
      },
      data: {
        currentPeriodStart: now,
        startDate: now
      }
    });
    console.log(`✅ Reset period dates for ${updatedSubscriptions.count} active subscriptions\n`);

    // 8. Also reset period dates for all subscriptions (not just ACTIVE)
    console.log('🔄 Resetting all subscription period dates...');
    const updatedAllSubscriptions = await prisma.subscription.updateMany({
      data: {
        currentPeriodStart: now,
        startDate: now
      }
    });
    console.log(`✅ Reset period dates for ${updatedAllSubscriptions.count} total subscriptions\n`);

    // 9. Summary
    console.log('═══════════════════════════════════════════════════════════');
    console.log('🎉 DATABASE RESET COMPLETE!');
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`📊 Summary:`);
    console.log(`   • Voice Simulations: ${deletedVoiceSims.count} deleted`);
    console.log(`   • Voice AI Feedbacks: ${deletedVoiceFeedbacks.count} deleted`);
    console.log(`   • Immigration Simulations: ${deletedImmigrationSims.count} deleted`);
    console.log(`   • Simulation Bookings: ${deletedBookings.count} deleted`);
    console.log(`   • Test Attempts: ${deletedTestAttempts.count} deleted`);
    console.log(`   • Legacy Simulations: ${deletedLegacySims.count} deleted`);
    console.log(`   • Subscriptions reset: ${updatedAllSubscriptions.count} total`);
    console.log('');
    console.log('✅ All simulation counters are now ZERO for all users!');
    console.log('✅ All users can now book new simulations!');
    console.log('✅ All billing periods reset to start from today!');
    console.log('═══════════════════════════════════════════════════════════\n');

  } catch (error) {
    console.error('❌ Error resetting database:', error);
    console.error('Stack:', error.stack);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the reset
resetAllSimulations()
  .then(() => {
    console.log('✅ Reset script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Reset script failed:', error);
    process.exit(1);
  });

