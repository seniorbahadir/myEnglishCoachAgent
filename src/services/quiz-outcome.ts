import { logQuizAttempt, getRolling7DayAccuracy } from "../db/attempts";
import { getSrsForWord, updateSrs } from "../db/srs";
import { suggestLevelChange } from "./level-detector";
import {
  computeSm2Schedule,
  qualityFromSuccess,
  type SrsState,
} from "./srs-algorithm";
import { useUserStore } from "../stores/user";
import type { QuizMode, SrsRow } from "../types";

function rowToState(row: SrsRow): SrsState {
  return {
    ease_factor: row.ease_factor,
    interval_days: row.interval_days,
    repetitions: row.repetitions,
  };
}

function scheduleToRow(
  wordId: number,
  s: ReturnType<typeof computeSm2Schedule>
): SrsRow {
  return {
    word_id: wordId,
    ease_factor: s.ease_factor,
    interval_days: s.interval_days,
    repetitions: s.repetitions,
    next_review_at: s.next_review_at,
    last_reviewed_at: s.last_reviewed_at,
  };
}

export async function recordQuizOutcome(input: {
  wordId: number;
  mode: QuizMode;
  correct: boolean;
  userAnswer?: string | null;
  aiFeedback?: string | null;
}): Promise<void> {
  await logQuizAttempt({
    word_id: input.wordId,
    quiz_mode: input.mode,
    is_correct: input.correct,
    user_answer: input.userAnswer ?? null,
    ai_feedback: input.aiFeedback ?? null,
  });

  const srs = await getSrsForWord(input.wordId);
  if (!srs) return;

  const reviewedAt = new Date().toISOString();
  const next = computeSm2Schedule(
    rowToState(srs),
    qualityFromSuccess(input.correct),
    reviewedAt
  );
  await updateSrs(input.wordId, scheduleToRow(input.wordId, next));

  const store = useUserStore.getState();
  const count = store.incrementAttemptsForLevel();
  if (count % 10 === 0) {
    const { correct: c, total: t } = await getRolling7DayAccuracy();
    const acc = t === 0 ? 0 : (c / t) * 100;
    const suggestion = suggestLevelChange(store.level, acc);
    if (suggestion.type !== "none" && suggestion.message) {
      store.setLevelSuggestion(suggestion.message);
    } else {
      store.setLevelSuggestion(null);
    }
    store.resetAttemptsCounter();
  }
}
