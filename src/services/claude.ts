import type {
  CEFRLevel,
  FillBlankPayload,
  GeneratedWordPayload,
  PlacementQuestionPayload,
  SentenceUsageEvaluationPayload,
  SessionAnalyzerPayload,
  WordDefinitionPayload,
  WrittenEvaluationPayload,
} from "../types";

const CLAUDE_API = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-sonnet-4-20250514";

interface MessagesResponse {
  content?: Array<{ type?: string; text?: string }>;
  error?: { message?: string };
}

function stripJsonFence(text: string): string {
  let t = text.trim();
  if (t.startsWith("```json")) {
    t = t.slice(7);
  } else if (t.startsWith("```")) {
    t = t.slice(3);
  }
  if (t.endsWith("```")) {
    t = t.slice(0, -3);
  }
  return t.trim();
}

export class ClaudeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ClaudeError";
  }
}

export async function callClaude(params: {
  system?: string;
  messages: Array<{ role: "user" | "assistant"; content: string }>;
  max_tokens?: number;
  apiKey: string;
}): Promise<string> {
  let res: Response;
  try {
    res = await fetch(CLAUDE_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": params.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: params.max_tokens ?? 1024,
        system: params.system,
        messages: params.messages,
      }),
    });
  } catch {
    throw new ClaudeError("Network error. Check your connection.");
  }
  const data = (await res.json()) as MessagesResponse;
  if (!res.ok) {
    throw new ClaudeError(
      data.error?.message ?? `API error (${res.status})`
    );
  }
  const text = data.content?.[0]?.text;
  if (!text) {
    throw new ClaudeError("Empty response from AI.");
  }
  return text;
}

export async function fetchWordDefinition(
  apiKey: string,
  word: string
): Promise<WordDefinitionPayload> {
  const text = await callClaude({
    apiKey,
    max_tokens: 800,
    messages: [
      {
        role: "user",
        content: `You are a vocabulary assistant. Given the English word or phrase: "${word}", return a JSON object with:
{ "translation_tr": string, "definition_en": string, "example_sentences": string[], "level": "A1"|"A2"|"B1"|"B2"|"C1"|"C2" }
Return only valid JSON, no markdown.`,
      },
    ],
  });
  const parsed = JSON.parse(stripJsonFence(text)) as WordDefinitionPayload;
  if (
    typeof parsed.translation_tr !== "string" ||
    typeof parsed.definition_en !== "string" ||
    !Array.isArray(parsed.example_sentences)
  ) {
    throw new ClaudeError("Invalid word definition format.");
  }
  return parsed;
}

export async function evaluateWrittenAnswer(
  apiKey: string,
  word: string,
  answer: string
): Promise<WrittenEvaluationPayload> {
  const text = await callClaude({
    apiKey,
    max_tokens: 500,
    messages: [
      {
        role: "user",
        content: `You are an English teacher evaluating a student answer. The target word is "${word}".
The student answered: "${answer}".
Return JSON: { "correct": boolean, "feedback": string, "better_alternatives": string[] }
Be lenient with minor spelling errors. Accept valid synonyms as correct.
Return only valid JSON.`,
      },
    ],
  });
  const parsed = JSON.parse(stripJsonFence(text)) as WrittenEvaluationPayload;
  if (typeof parsed.correct !== "boolean" || typeof parsed.feedback !== "string") {
    throw new ClaudeError("Invalid evaluation format.");
  }
  if (!Array.isArray(parsed.better_alternatives)) {
    parsed.better_alternatives = [];
  }
  return parsed;
}

export async function generateFillBlank(
  apiKey: string,
  word: string,
  level: string
): Promise<FillBlankPayload> {
  const text = await callClaude({
    apiKey,
    max_tokens: 600,
    system: `Create a fill-in-the-blank exercise for English learners at ${level} level.`,
    messages: [
      {
        role: "user",
        content: `Create a sentence with a gap for the word "${word}".
Return JSON only:
{ "sentence_with_gap": string, "answer": string, "full_sentence": string, "explanation": string }
Use ____ for the blank. "answer" must be exactly "${word}" (case-insensitive match allowed).`,
      },
    ],
  });
  const parsed = JSON.parse(stripJsonFence(text)) as FillBlankPayload;
  if (
    typeof parsed.sentence_with_gap !== "string" ||
    typeof parsed.answer !== "string"
  ) {
    throw new ClaudeError("Invalid fill-blank format.");
  }
  return parsed;
}

export async function generateVocabularyWords(
  apiKey: string,
  count: number,
  level: CEFRLevel,
  weakAreas: string
): Promise<GeneratedWordPayload[]> {
  const text = await callClaude({
    apiKey,
    max_tokens: 2048,
    messages: [
      {
        role: "user",
        content: `Generate ${count} English vocabulary words appropriate for a ${level} level learner.
Topics to focus on based on weak areas: ${weakAreas || "general vocabulary"}.
Return JSON array only: [{ "word": string, "translation_tr": string, "definition_en": string, "example_sentences": string[], "level": string }]`,
      },
    ],
  });
  const parsed = JSON.parse(stripJsonFence(text)) as GeneratedWordPayload[];
  if (!Array.isArray(parsed)) {
    throw new ClaudeError("Invalid word list format.");
  }
  return parsed;
}

export async function extractWordsFromConversation(
  apiKey: string,
  pastedText: string,
  userLevel: string
): Promise<GeneratedWordPayload[]> {
  const text = await callClaude({
    apiKey,
    max_tokens: 2048,
    messages: [
      {
        role: "user",
        content: `The user pasted this text (possibly a chat export). Extract 5-15 English words or phrases that would be valuable for a ${userLevel} Turkish learner — prefer advanced or unknown-looking items.
Return JSON array only: [{ "word": string, "translation_tr": string, "definition_en": string, "example_sentences": string[], "level": string }]

Text:
---
${pastedText.slice(0, 12000)}
---`,
      },
    ],
  });
  const parsed = JSON.parse(stripJsonFence(text)) as GeneratedWordPayload[];
  if (!Array.isArray(parsed)) {
    throw new ClaudeError("Could not extract words.");
  }
  return parsed;
}

export async function analyzeConversationSession(
  apiKey: string,
  transcript: string
): Promise<SessionAnalyzerPayload> {
  const text = await callClaude({
    apiKey,
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `Analyze this English learning conversation and identify error patterns.
Return JSON: { "patterns": [{ "type": string, "description": string, "example": string }], "summary": string, "level_estimate": string }
Focus on: grammar, vocabulary misuse, article errors, preposition errors, tense errors.
Return only valid JSON.

Conversation:
---
${transcript.slice(0, 14000)}
---`,
      },
    ],
  });
  const parsed = JSON.parse(stripJsonFence(text)) as SessionAnalyzerPayload;
  if (!Array.isArray(parsed.patterns) || typeof parsed.summary !== "string") {
    throw new ClaudeError("Invalid analysis format.");
  }
  return parsed;
}

export async function generatePlacementQuestion(
  apiKey: string,
  context: string,
  targetBand: string
): Promise<PlacementQuestionPayload> {
  const text = await callClaude({
    apiKey,
    max_tokens: 600,
    messages: [
      {
        role: "user",
        content: `Create ONE multiple-choice English grammar/vocabulary question for placement testing at approximately ${targetBand} difficulty.
${context}

Return JSON only:
{ "question": string, "options": string[4], "correct_index": 0-3, "explanation": string }`,
      },
    ],
  });
  const parsed = JSON.parse(stripJsonFence(text)) as PlacementQuestionPayload;
  if (
    !Array.isArray(parsed.options) ||
    parsed.options.length !== 4 ||
    typeof parsed.correct_index !== "number"
  ) {
    throw new ClaudeError("Invalid placement question.");
  }
  return parsed;
}

export async function estimateLevelFromPlacement(
  apiKey: string,
  answersSummary: string
): Promise<CEFRLevel> {
  const text = await callClaude({
    apiKey,
    max_tokens: 100,
    messages: [
      {
        role: "user",
        content: `Based on this placement test performance summary, output exactly one CEFR level: A1, A2, B1, B2, C1, or C2.
Return JSON only: { "level": "B1" }

Summary:
${answersSummary}`,
      },
    ],
  });
  const parsed = JSON.parse(stripJsonFence(text)) as { level: string };
  const lv = parsed.level?.toUpperCase() as CEFRLevel;
  const allowed: CEFRLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
  if (!allowed.includes(lv)) {
    return "B1";
  }
  return lv;
}

export async function evaluateSentenceUsage(
  apiKey: string,
  word: string,
  userMeaningTr: string,
  userSentenceEn: string
): Promise<SentenceUsageEvaluationPayload> {
  const text = await callClaude({
    apiKey,
    max_tokens: 600,
    messages: [
      {
        role: "user",
        content: `You are an English teacher. The student is learning the English word/phrase: "${word}".
They wrote the Turkish meaning: "${userMeaningTr}"
They wrote an English example sentence: "${userSentenceEn}"

Evaluate if the English sentence correctly uses "${word}" in a natural way. Minor grammar slips are ok if the word usage is right.

Return JSON only:
{ "usage_ok": boolean, "feedback_tr": string (feedback in Turkish), "corrected_sentence_en": string | null (if the sentence needs fixing, give a natural corrected English sentence; else null) }`,
      },
    ],
  });
  const parsed = JSON.parse(stripJsonFence(text)) as SentenceUsageEvaluationPayload;
  if (typeof parsed.usage_ok !== "boolean" || typeof parsed.feedback_tr !== "string") {
    throw new ClaudeError("Invalid sentence check format.");
  }
  return {
    usage_ok: parsed.usage_ok,
    feedback_tr: parsed.feedback_tr,
    corrected_sentence_en:
      parsed.corrected_sentence_en === undefined
        ? null
        : parsed.corrected_sentence_en,
  };
}
