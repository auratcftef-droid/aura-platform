const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function clearAllPoints() {
  try {
    console.log('🧹 Clearing all points from database...');
    
    // Reset all pointsEarned to 0 in TestQuestionAnswer
    const result = await prisma.testQuestionAnswer.updateMany({
      data: {
        pointsEarned: 0
      }
    });
    
    console.log(`✅ Reset points for ${result.count} test question answers`);
    
    // Also reset scores in TestAttempt
    const attemptResult = await prisma.testAttempt.updateMany({
      data: {
        score: null
      }
    });
    
    console.log(`✅ Reset scores for ${attemptResult.count} test attempts`);
    
    console.log('🎉 All points cleared successfully!');
    
  } catch (error) {
    console.error('❌ Error clearing points:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

clearAllPoints();

