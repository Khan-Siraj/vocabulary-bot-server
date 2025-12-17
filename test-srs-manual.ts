
import { srsService } from './src/services/srs.service';

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    process.exit(1);
  } else {
    console.log(`✅ PASSED: ${message}`);
  }
}

function testSRS() {
  console.log('--- Testing SRS Service ---');

  // Test 1: First Review (Success)
  const r1 = srsService.calculateReview(2.5, 0, 0, 4);
  assert(r1.interval === 1, 'First review interval should be 1');
  assert(r1.repetitions === 1, 'First review repetitions should be 1');
  assert(r1.easeFactor === 2.5, 'EF should remain 2.5 for quality 4');

  // Test 2: Failure
  const r2 = srsService.calculateReview(2.5, 5, 10, 1);
  assert(r2.interval === 1, 'Failure should reset interval to 1');
  assert(r2.repetitions === 0, 'Failure should reset repetitions to 0');
  assert(r2.easeFactor === 2.5, 'Failure should not change EF');

  // Test 3: Second Repetition
  const r3 = srsService.calculateReview(2.5, 1, 1, 4);
  assert(r3.interval === 6, 'Second repetition interval should be 6');
  assert(r3.repetitions === 2, 'Second repetition count should be 2');

  // Test 4: Third Repetition
  const r4 = srsService.calculateReview(2.5, 2, 6, 4);
  assert(r4.interval === 15, 'Third repetition interval should be 6 * 2.5 = 15');

  // Test 5: Hard word (EF Decrease)
  const r5 = srsService.calculateReview(2.5, 2, 6, 3);
  assert(Math.abs(r5.easeFactor - 2.36) < 0.01, `EF should decrease to ~2.36, got ${r5.easeFactor}`);

  console.log('--- All SRS Tests Passed ---');
}

testSRS();
