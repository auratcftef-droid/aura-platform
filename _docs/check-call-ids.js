const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkCallIds() {
  try {
    console.log('🔍 Checking recent voice simulations for call IDs...\n');
    
    // Get recent voice simulations (last 10)
    const simulations = await prisma.voiceSimulation.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true,
        status: true,
        vapiSessionId: true,
        createdAt: true,
        updatedAt: true
      }
    });

    console.log(`📊 Found ${simulations.length} recent simulations:\n`);
    
    let validCallIds = 0;
    let placeholderCallIds = 0;
    let nullCallIds = 0;
    let invalidFormat = 0;

    simulations.forEach((sim, index) => {
      const callId = sim.vapiSessionId;
      const isUUID = callId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(callId);
      const isLegacy = callId && callId.startsWith('call_');
      const isPlaceholder = callId && callId.startsWith('web-call-');
      
      let status = '';
      if (!callId) {
        status = '❌ NULL';
        nullCallIds++;
      } else if (isPlaceholder) {
        status = '⚠️ PLACEHOLDER (web-call-...)';
        placeholderCallIds++;
      } else if (isUUID) {
        status = '✅ VALID UUID (like VAPI dashboard)';
        validCallIds++;
      } else if (isLegacy) {
        status = '✅ VALID LEGACY (call_...)';
        validCallIds++;
      } else {
        status = '❌ INVALID FORMAT';
        invalidFormat++;
      }

      console.log(`${index + 1}. Simulation: ${sim.id}`);
      console.log(`   Status: ${sim.status}`);
      console.log(`   Call ID: ${callId || '(null)'}`);
      console.log(`   Format: ${status}`);
      console.log(`   Created: ${sim.createdAt}`);
      console.log(`   Updated: ${sim.updatedAt}`);
      console.log('');
    });

    console.log('\n📈 Summary:');
    console.log(`   ✅ Valid call IDs (UUID/legacy): ${validCallIds}`);
    console.log(`   ⚠️  Placeholder IDs (web-call-...): ${placeholderCallIds}`);
    console.log(`   ❌ Null call IDs: ${nullCallIds}`);
    console.log(`   ❌ Invalid format: ${invalidFormat}`);
    console.log(`   📊 Total: ${simulations.length}`);

    // Check if we have any valid UUIDs (like VAPI dashboard)
    const hasValidUUIDs = simulations.some(sim => {
      const callId = sim.vapiSessionId;
      return callId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(callId);
    });

    console.log('\n🎯 Result:');
    if (hasValidUUIDs) {
      console.log('   ✅ YES - System is using correct UUID call IDs (like VAPI dashboard)!');
    } else if (placeholderCallIds > 0) {
      console.log('   ❌ NO - System is still using placeholder IDs (web-call-...)');
      console.log('   ⚠️  The fix may not have been tested yet, or call IDs are not being captured.');
    } else if (nullCallIds > 0) {
      console.log('   ❌ NO - Call IDs are NULL (not being captured at all)');
    } else {
      console.log('   ⚠️  No recent simulations found or all have invalid formats');
    }

  } catch (error) {
    console.error('❌ Error checking call IDs:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkCallIds();



