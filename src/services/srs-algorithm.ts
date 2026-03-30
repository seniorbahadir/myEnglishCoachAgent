/**
 * SM-2 spaced repetition. Pure functions; quality 0–5 (5 = perfect recall).
 * Failure uses quality 2 so interval resets per SM-2 rules (q < 3).
 */

export interface SrsState {
  ease_factor: number;
  interval_days: number;
  repetitions: number;
}

export interface SrsScheduleResult extends SrsState {
  next_review_at: string;
  last_reviewed_at: string;
}

function clampEase(ef: number): number {
  return Math.max(1.3, ef);
}

function nextEaseFactor(ef: number, quality: number): number {
  const q = quality;
  const next =
    ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  return clampEase(next);
}

function addDays(iso: string, days: number): string {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export function computeSm2Schedule(
  previous: SrsState,
  quality: number,
  reviewedAtIso: string
): SrsScheduleResult {
  let { ease_factor: ef, interval_days: interval, repetitions: rep } = previous;

  if (quality < 3) {
    rep = 0;
    interval = 1;
    ef = nextEaseFactor(ef, quality);
  } else {
    ef = nextEaseFactor(ef, quality);
    rep += 1;
    if (rep === 1) {
      interval = 1;
    } else if (rep === 2) {
      interval = 6;
    } else {
      interval = Math.max(1, Math.round(interval * ef));
    }
  }

  return {
    ease_factor: ef,
    interval_days: interval,
    repetitions: rep,
    last_reviewed_at: reviewedAtIso,
    next_review_at: addDays(reviewedAtIso, interval),
  };
}

export function qualityFromSuccess(success: boolean): number {
  return success ? 5 : 2;
}
