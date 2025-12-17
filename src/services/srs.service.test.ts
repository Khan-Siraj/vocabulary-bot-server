
import { srsService } from './srs.service';

describe('SRS Service (SM-2 Algorithm)', () => {
  
  // Base case: New word
  test('should initialize a new word correctly (first review)', () => {
    // Quality >= 3 (Success)
    const result = srsService.calculateReview(2.5, 0, 0, 4);
    
    expect(result.interval).toBe(1);
    expect(result.repetitions).toBe(1);
    expect(result.easeFactor).toBe(2.5); // No change for first time usually?, logic check:
    // nextEF = 2.5 + (0.1 - (5-4)*(0.08 + (5-4)*0.02)) = 2.5 + (0.1 - 1*0.1) = 2.5
    expect(result.nextReviewDate.getTime()).toBeGreaterThan(Date.now());
  });

  test('should reset interval on failure (Quality < 3)', () => {
    const result = srsService.calculateReview(2.5, 5, 10, 1); // Failed

    expect(result.interval).toBe(1);
    expect(result.repetitions).toBe(0);
    // Ease factor shouldn't change on failure in standard SM2? Or does it?
    // My implementation: if quality < 3, nextEF = currentEF (no change in loop branch)
    expect(result.easeFactor).toBe(2.5); 
  });

  test('should increase interval for second repetition', () => {
    const result = srsService.calculateReview(2.5, 1, 1, 4); // Second success
    
    expect(result.interval).toBe(6);
    expect(result.repetitions).toBe(2);
  });

  test('should calculate complex interval for third repetition', () => {
    const ef = 2.5;
    const interval = 6;
    const result = srsService.calculateReview(ef, 2, interval, 4); 
    
    // Rep 2 -> 3
    // Interval = currentInterval * EF = 6 * 2.5 = 15
    expect(result.interval).toBe(15);
    expect(result.repetitions).toBe(3);
  });

  test('should decrease Ease Factor for hard words (Quality = 3)', () => {
    // EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
    // q=3: 5-3=2. (0.08 + 2*0.02) = 0.12. 
    // EF' = EF + (0.1 - 2 * 0.12) = EF + (0.1 - 0.24) = EF - 0.14
    const result = srsService.calculateReview(2.5, 2, 6, 3);
    
    expect(result.easeFactor).toBeCloseTo(2.36);
  });

  test('should increase Ease Factor for easy words (Quality = 5)', () => {
    // q=5: 5-5=0. 
    // EF' = EF + (0.1 - 0) = EF + 0.1
    const result = srsService.calculateReview(2.5, 2, 6, 5);
    
    expect(result.easeFactor).toBeCloseTo(2.6);
  });

  test('should not let Ease Factor drop below 1.3', () => {
    // Force it down
    let ef = 1.35;
    // q=3 decreases by 0.14. 1.35 - 0.14 = 1.21 => should cap at 1.3
    const result = srsService.calculateReview(ef, 2, 6, 3);
    
    expect(result.easeFactor).toBe(1.3);
  });
});
