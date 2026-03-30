import { getDatabase } from "./schema";
import type { WordRow, WordSource, WordWithSrs, CEFRLevel } from "../types";
import type { SrsRow } from "../types";

function parseExamples(json: string): string[] {
  try {
    const p = JSON.parse(json) as unknown;
    return Array.isArray(p) ? (p as string[]) : [];
  } catch {
    return [];
  }
}

export async function insertWord(input: {
  word: string;
  translation_tr: string | null;
  definition_en: string | null;
  example_sentences: string[];
  level: string | null;
  source: WordSource;
}): Promise<number> {
  return insertWordInTransaction(input);
}

export async function insertWordInTransaction(input: {
  word: string;
  translation_tr: string | null;
  definition_en: string | null;
  example_sentences: string[];
  level: string | null;
  source: WordSource;
}): Promise<number> {
  const db = await getDatabase();
  let newId = 0;
  await db.withTransactionAsync(async () => {
    const examplesJson = JSON.stringify(input.example_sentences);
    await db.runAsync(
      `INSERT INTO words (word, translation_tr, definition_en, example_sentences, level, source)
       VALUES (?, ?, ?, ?, ?, ?)`,
      input.word.trim(),
      input.translation_tr,
      input.definition_en,
      examplesJson,
      input.level,
      input.source
    );
    const r = await db.getFirstAsync<{ id: number }>(
      "SELECT last_insert_rowid() as id"
    );
    newId = r?.id ?? 0;
    await db.runAsync(
      `INSERT INTO srs_data (word_id, ease_factor, interval_days, repetitions, next_review_at, last_reviewed_at)
       VALUES (?, 2.5, 1, 0, datetime('now'), NULL)`,
      newId
    );
  });
  return newId;
}

export async function getWordById(id: number): Promise<WordWithSrs | null> {
  const db = await getDatabase();
  const w = await db.getFirstAsync<WordRow>(
    "SELECT * FROM words WHERE id = ?",
    id
  );
  if (!w) return null;
  const srs = await db.getFirstAsync<SrsRow>(
    "SELECT * FROM srs_data WHERE word_id = ?",
    id
  );
  if (!srs) return null;
  return { ...w, srs };
}

export async function listWords(search?: string): Promise<WordRow[]> {
  const db = await getDatabase();
  if (search && search.trim()) {
    const q = `%${search.trim().toLowerCase()}%`;
    return db.getAllAsync<WordRow>(
      `SELECT * FROM words WHERE lower(word) LIKE ? OR lower(translation_tr) LIKE ? ORDER BY created_at DESC`,
      q,
      q
    );
  }
  return db.getAllAsync<WordRow>(
    "SELECT * FROM words ORDER BY created_at DESC"
  );
}

export async function getWordsByLevel(level: CEFRLevel): Promise<WordRow[]> {
  const db = await getDatabase();
  return db.getAllAsync<WordRow>(
    "SELECT * FROM words WHERE level = ?",
    level
  );
}

export async function getRandomWordsByLevel(
  level: string,
  limit: number,
  excludeId?: number
): Promise<WordRow[]> {
  const db = await getDatabase();
  if (excludeId) {
    return db.getAllAsync<WordRow>(
      `SELECT * FROM words WHERE level = ? AND id != ? ORDER BY RANDOM() LIMIT ?`,
      level,
      excludeId,
      limit
    );
  }
  return db.getAllAsync<WordRow>(
    `SELECT * FROM words WHERE level = ? ORDER BY RANDOM() LIMIT ?`,
    level,
    limit
  );
}

export async function getRandomWord(): Promise<WordRow | null> {
  const db = await getDatabase();
  return db.getFirstAsync<WordRow>(
    "SELECT * FROM words ORDER BY RANDOM() LIMIT 1"
  );
}

export async function countWords(): Promise<number> {
  const db = await getDatabase();
  const r = await db.getFirstAsync<{ c: number }>(
    "SELECT COUNT(*) as c FROM words"
  );
  return r?.c ?? 0;
}

export async function countWordsByLevel(): Promise<Record<string, number>> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ level: string | null; c: number }>(
    "SELECT level, COUNT(*) as c FROM words GROUP BY level"
  );
  const out: Record<string, number> = {};
  for (const row of rows) {
    const k = row.level ?? "unknown";
    out[k] = row.c;
  }
  return out;
}

export function getExampleSentences(word: WordRow): string[] {
  return parseExamples(word.example_sentences);
}
