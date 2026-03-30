import { getExampleSentences } from "../db/words";
import type { WordRow } from "../types";

export function buildOfflineCloze(word: WordRow): {
  sentence_with_gap: string;
  answer: string;
  full_sentence: string;
  explanation: string;
} {
  const examples = getExampleSentences(word);
  const full = examples[0] ?? `This is a practice sentence with ${word.word}.`;
  const w = word.word.trim();
  const lower = full.toLowerCase();
  const idx = lower.indexOf(w.toLowerCase());
  let gap = full;
  if (idx >= 0) {
    gap =
      full.slice(0, idx) + "____" + full.slice(idx + w.length);
  } else {
    gap = `____ ${full}`;
  }
  return {
    sentence_with_gap: gap,
    answer: w,
    full_sentence: full,
    explanation: "Practice using the word in context.",
  };
}
