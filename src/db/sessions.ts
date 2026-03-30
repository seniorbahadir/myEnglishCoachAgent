import { getDatabase } from "./schema";
import type { ChatMessage } from "../types";

export async function saveConversationSession(input: {
  messages: ChatMessage[];
  error_summary: string | null;
  started_at: string;
  ended_at: string;
}): Promise<number> {
  const db = await getDatabase();
  const json = JSON.stringify(input.messages);
  await db.runAsync(
    `INSERT INTO conversation_sessions (messages, error_summary, started_at, ended_at) VALUES (?, ?, ?, ?)`,
    json,
    input.error_summary,
    input.started_at,
    input.ended_at
  );
  const r = await db.getFirstAsync<{ id: number }>(
    "SELECT last_insert_rowid() as id"
  );
  return r?.id ?? 0;
}

export async function updateSessionMessages(
  id: number,
  messages: ChatMessage[]
): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    "UPDATE conversation_sessions SET messages = ? WHERE id = ?",
    JSON.stringify(messages),
    id
  );
}
