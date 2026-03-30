import { getDatabase } from "./schema";
import type { SrsRow, WordRow, WordWithSrs } from "../types";

export async function getSrsForWord(wordId: number): Promise<SrsRow | null> {
  const db = await getDatabase();
  return db.getFirstAsync<SrsRow>(
    "SELECT * FROM srs_data WHERE word_id = ?",
    wordId
  );
}

export async function updateSrs(wordId: number, row: SrsRow): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `UPDATE srs_data SET ease_factor = ?, interval_days = ?, repetitions = ?, next_review_at = ?, last_reviewed_at = ?
     WHERE word_id = ?`,
    row.ease_factor,
    row.interval_days,
    row.repetitions,
    row.next_review_at,
    row.last_reviewed_at,
    wordId
  );
}

type JoinRow = WordRow & SrsRow;

export async function getQuizQueueOrdered(limit: number): Promise<WordWithSrs[]> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const rows = await db.getAllAsync<JoinRow>(
    `SELECT w.id, w.word, w.translation_tr, w.definition_en, w.example_sentences, w.level, w.source, w.created_at,
            s.word_id, s.ease_factor, s.interval_days, s.repetitions, s.next_review_at, s.last_reviewed_at
     FROM words w
     INNER JOIN srs_data s ON s.word_id = w.id
     ORDER BY
       CASE WHEN s.next_review_at <= ? THEN 0 ELSE 1 END,
       s.next_review_at ASC
     LIMIT ?`,
    now,
    limit
  );
  return rows.map((r) => ({
    id: r.id,
    word: r.word,
    translation_tr: r.translation_tr,
    definition_en: r.definition_en,
    example_sentences: r.example_sentences,
    level: r.level,
    source: r.source,
    created_at: r.created_at,
    srs: {
      word_id: r.word_id,
      ease_factor: r.ease_factor,
      interval_days: r.interval_days,
      repetitions: r.repetitions,
      next_review_at: r.next_review_at,
      last_reviewed_at: r.last_reviewed_at,
    },
  }));
}

export async function countDueToday(): Promise<number> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const r = await db.getFirstAsync<{ c: number }>(
    `SELECT COUNT(*) as c FROM srs_data WHERE next_review_at <= ?`,
    now
  );
  return r?.c ?? 0;
}
