import { getDatabase } from "./schema";
import type { ErrorPatternRow } from "../types";

export async function listErrorPatterns(): Promise<ErrorPatternRow[]> {
  const db = await getDatabase();
  return db.getAllAsync<ErrorPatternRow>(
    "SELECT * FROM error_patterns ORDER BY occurrence_count DESC"
  );
}

export async function upsertErrorPatterns(
  patterns: Array<{ type: string; description: string; example: string }>
): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    for (const p of patterns) {
      const existing = await db.getFirstAsync<ErrorPatternRow>(
        "SELECT * FROM error_patterns WHERE pattern_type = ?",
        p.type
      );
      if (existing) {
        await db.runAsync(
          `UPDATE error_patterns SET occurrence_count = occurrence_count + 1, description = ?, example = ?, last_seen = ? WHERE id = ?`,
          p.description,
          p.example,
          now,
          existing.id
        );
      } else {
        await db.runAsync(
          `INSERT INTO error_patterns (pattern_type, description, example, occurrence_count, last_seen) VALUES (?, ?, ?, 1, ?)`,
          p.type,
          p.description,
          p.example,
          now
        );
      }
    }
  });
}
