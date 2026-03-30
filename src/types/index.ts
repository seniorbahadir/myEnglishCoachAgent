export type CEFRLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type WordSource =
  | "manual"
  | "ai_generated"
  | "conversation_import"
  | "bundled_seed";

export type QuizMode =
  | "multiple_choice"
  | "fill_blank"
  | "written"
  | "conversation";

export type MemoryNoteCategory = "grammar" | "vocabulary" | "idiom" | "other";

export interface UserProfileRow {
  id: number;
  name: string | null;
  level: string;
  api_key: string | null;
  created_at: string | null;
  updated_at: string | null;
  onboarding_complete: number;
  streak_days: number;
  last_active_date: string | null;
}

export interface WordRow {
  id: number;
  word: string;
  translation_tr: string | null;
  definition_en: string | null;
  example_sentences: string;
  level: string | null;
  source: string | null;
  created_at: string | null;
}

export interface SrsRow {
  word_id: number;
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  next_review_at: string | null;
  last_reviewed_at: string | null;
}

export interface WordWithSrs extends WordRow {
  srs: SrsRow;
}

export interface QuizAttemptRow {
  id: number;
  word_id: number | null;
  quiz_mode: string;
  is_correct: number;
  user_answer: string | null;
  ai_feedback: string | null;
  attempted_at: string | null;
}

export interface ConversationSessionRow {
  id: number;
  messages: string;
  error_summary: string | null;
  started_at: string | null;
  ended_at: string | null;
}

export interface MemoryNoteRow {
  id: number;
  content: string;
  category: string;
  word_id: number | null;
  created_at: string | null;
}

export interface ErrorPatternRow {
  id: number;
  pattern_type: string;
  description: string | null;
  example: string | null;
  occurrence_count: number;
  last_seen: string | null;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface WordDefinitionPayload {
  translation_tr: string;
  definition_en: string;
  example_sentences: string[];
  level: CEFRLevel;
}

export interface WrittenEvaluationPayload {
  correct: boolean;
  feedback: string;
  better_alternatives: string[];
}

export interface SessionAnalyzerPayload {
  patterns: Array<{
    type: string;
    description: string;
    example: string;
  }>;
  summary: string;
  level_estimate: string;
}

export interface GeneratedWordPayload {
  word: string;
  translation_tr: string;
  definition_en: string;
  example_sentences: string[];
  level: string;
}

export interface PlacementQuestionPayload {
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

export interface FillBlankPayload {
  sentence_with_gap: string;
  answer: string;
  full_sentence: string;
  explanation: string;
}

export interface LevelSuggestion {
  type: "up" | "down" | "none";
  message: string;
  rollingAccuracy: number;
}

export interface SentenceUsageEvaluationPayload {
  usage_ok: boolean;
  feedback_tr: string;
  corrected_sentence_en: string | null;
}

export interface TopicItem {
  id: string;
  unitId: string;
  title: string;
  body: string;
}

export interface UnitMeta {
  id: string;
  label: string;
}
