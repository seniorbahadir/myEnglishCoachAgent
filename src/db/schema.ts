import * as SQLite from "expo-sqlite";

let dbInstance: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) {
    return dbInstance;
  }
  const db = await SQLite.openDatabaseAsync("linguamax.db");
  await db.execAsync("PRAGMA foreign_keys = ON;");
  await runMigrations(db);
  dbInstance = db;
  return db;
}

async function runMigrations(db: SQLite.SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>(
    "PRAGMA user_version"
  );
  let version = row?.user_version ?? 0;

  if (version < 1) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS user_profile (
        id INTEGER PRIMARY KEY,
        name TEXT,
        level TEXT DEFAULT 'B1',
        api_key TEXT,
        created_at TEXT,
        updated_at TEXT,
        onboarding_complete INTEGER DEFAULT 0,
        streak_days INTEGER DEFAULT 0,
        last_active_date TEXT
      );

      CREATE TABLE IF NOT EXISTS words (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        word TEXT NOT NULL,
        translation_tr TEXT,
        definition_en TEXT,
        example_sentences TEXT,
        level TEXT,
        source TEXT,
        created_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS srs_data (
        word_id INTEGER PRIMARY KEY REFERENCES words(id) ON DELETE CASCADE,
        ease_factor REAL DEFAULT 2.5,
        interval_days INTEGER DEFAULT 1,
        repetitions INTEGER DEFAULT 0,
        next_review_at TEXT DEFAULT (datetime('now')),
        last_reviewed_at TEXT
      );

      CREATE TABLE IF NOT EXISTS quiz_attempts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        word_id INTEGER REFERENCES words(id) ON DELETE CASCADE,
        quiz_mode TEXT,
        is_correct INTEGER,
        user_answer TEXT,
        ai_feedback TEXT,
        attempted_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS conversation_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        messages TEXT,
        error_summary TEXT,
        started_at TEXT,
        ended_at TEXT
      );

      CREATE TABLE IF NOT EXISTS memory_notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        content TEXT NOT NULL,
        category TEXT DEFAULT 'other',
        word_id INTEGER REFERENCES words(id) ON DELETE SET NULL,
        created_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS error_patterns (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        pattern_type TEXT,
        description TEXT,
        example TEXT,
        occurrence_count INTEGER DEFAULT 1,
        last_seen TEXT DEFAULT (datetime('now'))
      );

      CREATE INDEX IF NOT EXISTS idx_words_level ON words(level);
      CREATE INDEX IF NOT EXISTS idx_srs_next ON srs_data(next_review_at);
      CREATE INDEX IF NOT EXISTS idx_attempts_word ON quiz_attempts(word_id);
      CREATE INDEX IF NOT EXISTS idx_attempts_date ON quiz_attempts(attempted_at);
    `);
    await db.execAsync("PRAGMA user_version = 1;");
    version = 1;
  }
}
