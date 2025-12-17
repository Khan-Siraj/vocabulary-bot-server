
/**
 * Spaced Repetition System (SRS) Service
 * Implements the SuperMemo-2 (SM-2) algorithm
 */

export interface ReviewResult {
  easeFactor: number;
  interval: number;
  repetitions: number;
  nextReviewDate: Date;
}

export const srsService = {
  /**
   * Calculate new SRS parameters based on user rating
   * 
   * Rating scale:
   * 5 - Perfect response
   * 4 - Correct response after a hesitation
   * 3 - Correct response recalled with serious difficulty
   * 2 - Incorrect response; where the correct one seemed easy to recall
   * 1 - Incorrect response; the correct one remembered
   * 0 - Complete blackout
   * 
   * @param currentEaseFactor Current ease factor (default 2.5)
   * @param currentRepetitions Current number of successful repetitions
   * @param currentInterval Current interval in days
   * @param quality Quality of response (0-5)
   */
  calculateReview: (
    currentEaseFactor: number,
    currentRepetitions: number,
    currentInterval: number,
    quality: number
  ): ReviewResult => {
    let nextEaseFactor = currentEaseFactor;
    let nextRepetitions = currentRepetitions;
    let nextInterval = currentInterval;

    // Update Ease Factor
    // EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
    // IF EF < 1.3, then EF = 1.3
    if (quality >= 3) {
      nextEaseFactor = currentEaseFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
      if (nextEaseFactor < 1.3) nextEaseFactor = 1.3;
      
      nextRepetitions += 1;
    } else {
      nextRepetitions = 0; // Reset repetitions on failure
      nextInterval = 1;    // Reset interval to 1 day
    }

    // Calculate Interval
    if (quality >= 3) {
      if (nextRepetitions === 1) {
        nextInterval = 1;
      } else if (nextRepetitions === 2) {
        nextInterval = 6;
      } else {
        nextInterval = Math.round(currentInterval * nextEaseFactor);
      }
    }

    // Calculate Next Review Date
    const nextReviewDate = new Date();
    nextReviewDate.setDate(nextReviewDate.getDate() + nextInterval);
    // Set to start of the day to avoid time drift issues slightly
    nextReviewDate.setHours(0, 0, 0, 0); 
    // If it was today, adding 0 days still makes it now, so ensure at least tomorrow if interval is >= 1
    // Actually, normally adding interval to *now* is fine.
    
    return {
      easeFactor: parseFloat(nextEaseFactor.toFixed(2)),
      interval: nextInterval,
      repetitions: nextRepetitions,
      nextReviewDate
    };
  }
};
