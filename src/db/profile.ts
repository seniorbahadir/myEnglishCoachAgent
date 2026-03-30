import { getDatabase } from "./schema";
import type { UserProfileRow } from "../types";

const PROFILE_ID = 1;

export async function getUserProfile(): Promise<UserProfileRow | null> {
  const db = await getDatabase();
  return db.getFirstAsync<UserProfileRow>(
    "SELECT * FROM user_profile WHERE id = ?",
    PROFILE_ID
  );
}

export async function upsertUserProfile(partial: {
  name?: string | null;
  level?: string;
  onboarding_complete?: number;
}): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const existing = await getUserProfile();
  if (!existing) {
    await db.runAsync(
      `INSERT INTO user_profile (id, name, level, api_key, created_at, updated_at, onboarding_complete, streak_days, last_active_date)
       VALUES (?, ?, ?, NULL, ?, ?, ?, 0, NULL)`,
      PROFILE_ID,
      partial.name ?? null,
      partial.level ?? "B1",
      now,
      now,
      partial.onboarding_complete ?? 0
    );
    return;
  }
  await db.runAsync(
    `UPDATE user_profile SET
      name = COALESCE(?, name),
      level = COALESCE(?, level),
      onboarding_complete = COALESCE(?, onboarding_complete),
      updated_at = ?
     WHERE id = ?`,
    partial.name !== undefined ? partial.name : null,
    partial.level !== undefined ? partial.level : null,
    partial.onboarding_complete !== undefined
      ? partial.onboarding_complete
      : null,
    now,
    PROFILE_ID
  );
}

export async function updateStreakIfNeeded(todayDate: string): Promise<number> {
  const db = await getDatabase();
  const row = await getUserProfile();
  if (!row) return 0;
  const last = row.last_active_date;
  if (last === todayDate) {
    return row.streak_days ?? 0;
  }
  const yesterday = new Date(todayDate);
  yesterday.setDate(yesterday.getDate() - 1);
  const yStr = yesterday.toISOString().slice(0, 10);
  let next = 1;
  if (last === yStr) {
    next = (row.streak_days ?? 0) + 1;
  }
  await db.runAsync(
    "UPDATE user_profile SET streak_days = ?, last_active_date = ?, updated_at = ? WHERE id = ?",
    next,
    todayDate,
    new Date().toISOString(),
    PROFILE_ID
  );
  return next;
}
