import seedVocabulary from "../data/seed-vocabulary.json";
import { getDatabase } from "./schema";
import { insertWordInTransaction } from "./words";
import type { WordSource } from "../types";

type SeedRow = {
  word: string;
  translation_tr: string | null;
  definition_en: string | null;
  example_sentences: string[];
  level: string;
};

const SOURCE: WordSource = "bundled_seed";

export async function seedBundledVocabularyIfNeeded(): Promise<void> {
  const db = await getDatabase();

  const rows = seedVocabulary as SeedRow[];
  const seen = new Set<string>();

  for (const row of rows) {
    const word = row.word.trim();
    if (!word) continue;
    const key = word.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const dup = await db.getFirstAsync<{ id: number }>(
      "SELECT id FROM words WHERE lower(word) = ?",
      key
    );
    if (dup) continue;

    const examples = row.example_sentences.filter(Boolean).slice(0, 1);
    const def =
      row.definition_en?.trim() ||
      row.translation_tr?.trim() ||
      word;

    await insertWordInTransaction({
      word,
      translation_tr: row.translation_tr?.trim() ?? null,
      definition_en: def,
      example_sentences: examples.length ? examples : [`Example: ${word}.`],
      level: row.level?.trim() || "B1",
      source: SOURCE,
    });
  }
}
