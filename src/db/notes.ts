import { getDatabase } from "./schema";
import type { MemoryNoteCategory, MemoryNoteRow } from "../types";

export async function insertNote(input: {
  content: string;
  category: MemoryNoteCategory;
  word_id?: number | null;
}): Promise<number> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO memory_notes (content, category, word_id) VALUES (?, ?, ?)`,
    input.content,
    input.category,
    input.word_id ?? null
  );
  const r = await db.getFirstAsync<{ id: number }>(
    "SELECT last_insert_rowid() as id"
  );
  return r?.id ?? 0;
}

export async function listNotes(search?: string): Promise<MemoryNoteRow[]> {
  const db = await getDatabase();
  if (search && search.trim()) {
    const q = `%${search.trim().toLowerCase()}%`;
    return db.getAllAsync<MemoryNoteRow>(
      `SELECT * FROM memory_notes WHERE lower(content) LIKE ? ORDER BY created_at DESC`,
      q
    );
  }
  return db.getAllAsync<MemoryNoteRow>(
    "SELECT * FROM memory_notes ORDER BY created_at DESC"
  );
}

export async function deleteNote(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync("DELETE FROM memory_notes WHERE id = ?", id);
}

export async function getNotesForPrompt(limit = 30): Promise<MemoryNoteRow[]> {
  const db = await getDatabase();
  return db.getAllAsync<MemoryNoteRow>(
    "SELECT * FROM memory_notes ORDER BY created_at DESC LIMIT ?",
    limit
  );
}
