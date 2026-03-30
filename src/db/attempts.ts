import { getDatabase } from "./schema";
import type { QuizAttemptRow, QuizMode } from "../types";

export async function logQuizAttempt(input: {
  word_id: number | null;
  quiz_mode: QuizMode;
  is_correct: boolean;
  user_answer?: string | null;
  ai_feedback?: string | null;
}): Promise<number> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO quiz_attempts (word_id, quiz_mode, is_correct, user_answer, ai_feedback)
     VALUES (?, ?, ?, ?, ?)`,
    input.word_id,
    input.quiz_mode,
    input.is_correct ? 1 : 0,
    input.user_answer ?? null,
    input.ai_feedback ?? null
  );
  const r = await db.getFirstAsync<{ id: number }>(
    "SELECT last_insert_rowid() as id"
  );
  return r?.id ?? 0;
}

export async function countAttemptsSince(isoDate: string): Promise<number> {
  const db = await getDatabase();
  const r = await db.getFirstAsync<{ c: number }>(
    `SELECT COUNT(*) as c FROM quiz_attempts WHERE attempted_at >= ?`,
    isoDate
  );
  return r?.c ?? 0;
}

export async function getRolling7DayAccuracy(): Promise<{
  correct: number;
  total: number;
}> {
  const db = await getDatabase();
  const since = new Date();
  since.setDate(since.getDate() - 7);
  const sinceStr = since.toISOString();
  const total = await db.getFirstAsync<{ c: number }>(
    `SELECT COUNT(*) as c FROM quiz_attempts WHERE attempted_at >= ? AND quiz_mode != 'conversation'`,
    sinceStr
  );
  const correct = await db.getFirstAsync<{ c: number }>(
    `SELECT COUNT(*) as c FROM quiz_attempts WHERE attempted_at >= ? AND is_correct = 1 AND quiz_mode != 'conversation'`,
    sinceStr
  );
  return {
    correct: correct?.c ?? 0,
    total: total?.c ?? 0,
  };
}

export async function getDailyAccuracyLast7Days(): Promise<
  { date: string; accuracy: number }[]
> {
  const db = await getDatabase();
  const out: { date: string; accuracy: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dayStart = new Date(d);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(d);
    dayEnd.setHours(23, 59, 59, 999);
    const total = await db.getFirstAsync<{ c: number }>(
      `SELECT COUNT(*) as c FROM quiz_attempts WHERE attempted_at >= ? AND attempted_at <= ? AND quiz_mode != 'conversation'`,
      dayStart.toISOString(),
      dayEnd.toISOString()
    );
    const correct = await db.getFirstAsync<{ c: number }>(
      `SELECT COUNT(*) as c FROM quiz_attempts WHERE attempted_at >= ? AND attempted_at <= ? AND is_correct = 1 AND quiz_mode != 'conversation'`,
      dayStart.toISOString(),
      dayEnd.toISOString()
    );
    const t = total?.c ?? 0;
    const c = correct?.c ?? 0;
    out.push({
      date: dayStart.toISOString().slice(0, 10),
      accuracy: t === 0 ? 0 : Math.round((c / t) * 1000) / 10,
    });
  }
  return out;
}

export async function getWordStats(wordId: number): Promise<{
  attempts: number;
  correct: number;
  incorrect: number;
  streak: number;
  last_seen: string | null;
}> {
  const db = await getDatabase();
  const attempts = await db.getAllAsync<QuizAttemptRow>(
    `SELECT * FROM quiz_attempts WHERE word_id = ? ORDER BY attempted_at DESC`,
    wordId
  );
  let correct = 0;
  let incorrect = 0;
  let streak = 0;
  for (const a of attempts) {
    if (a.is_correct) correct++;
    else incorrect++;
  }
  for (const a of attempts) {
    if (a.is_correct) streak++;
    else break;
  }
  const last_seen = attempts[0]?.attempted_at ?? null;
  return {
    attempts: attempts.length,
    correct,
    incorrect,
    streak,
    last_seen,
  };
}

export async function getTotalQuizAttempts(): Promise<number> {
  const db = await getDatabase();
  const r = await db.getFirstAsync<{ c: number }>(
    "SELECT COUNT(*) as c FROM quiz_attempts WHERE quiz_mode != 'conversation'"
  );
  return r?.c ?? 0;
}
