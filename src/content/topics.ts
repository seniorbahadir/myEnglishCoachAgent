import type { TopicItem, UnitMeta } from "../types";
import {
  UNIT2_EXPLANATION,
  UNIT2_QUESTIONS,
  UNIT3_EXPLANATION,
  UNIT3_QUESTIONS,
  UNIT4_EXPLANATION,
  UNIT4_QUESTIONS,
  UNIT5_EXPLANATION,
  UNIT5_QUESTIONS,
  UNIT6_EXPLANATION,
  UNIT6_QUESTIONS,
} from "./bookUnits2to6";
import { UNIT1_GRAMMAR_BODY } from "./unit1Grammar";

export const UNITS: UnitMeta[] = [
  { id: "unit1", label: "Unit 1" },
  { id: "unit2", label: "Unit 2" },
  { id: "unit3", label: "Unit 3" },
  { id: "unit4", label: "Unit 4" },
  { id: "unit5", label: "Unit 5" },
  { id: "unit6", label: "Unit 6" },
  { id: "unit7", label: "Unit 7" },
  { id: "unit8", label: "Unit 8" },
];

const PLACEHOLDER = `Bu ünite için içerik yakında eklenecek.

İstersen metni buraya ekleyebilirsin; uygulama güncellemesiyle birlikte güncellenebilir.`;

function unitBody(explanation: string, questions: string) {
  return `[EXPLANATION]\n${explanation.trim()}\n\n[QUESTIONS]\n${questions.trim()}`;
}

const UNIT2_BODY = unitBody(UNIT2_EXPLANATION, UNIT2_QUESTIONS);
const UNIT3_BODY = unitBody(UNIT3_EXPLANATION, UNIT3_QUESTIONS);
const UNIT4_BODY = unitBody(UNIT4_EXPLANATION, UNIT4_QUESTIONS);
const UNIT5_BODY = unitBody(UNIT5_EXPLANATION, UNIT5_QUESTIONS);
const UNIT6_BODY = unitBody(UNIT6_EXPLANATION, UNIT6_QUESTIONS);

export const TOPICS: TopicItem[] = [
  {
    id: "unit1-grammar",
    unitId: "unit1",
    title:
      "GRAMER: Present Simple & Continuous · Stative verbs · Kelime konuları",
    body: unitBody(
      UNIT1_GRAMMAR_BODY,
      `
1. Do you ever buy second-hand goods?
2. Does she work in an office?
3. How often does he go shopping?
4. Are they working in the bank?
5. Is she selling her car?
6. What are you doing right now?
7. Where are you planning to go this evening?
8. Why is she selling her car?
      `
    ),
  },
  {
    id: "unit2",
    unitId: "unit2",
    title: "Unit 2 — FINANCES (Konu anlatımı & ünite soruları)",
    body: UNIT2_BODY,
  },
  {
    id: "unit3",
    unitId: "unit3",
    title: "Unit 3 — BOOKS & MOVIES (Konu anlatımı & ünite soruları)",
    body: UNIT3_BODY,
  },
  {
    id: "unit4",
    unitId: "unit4",
    title: "Unit 4 — TRAVEL (Konu anlatımı & ünite soruları)",
    body: UNIT4_BODY,
  },
  {
    id: "unit5",
    unitId: "unit5",
    title: "Unit 5 — HEALTH (Konu anlatımı & ünite soruları)",
    body: UNIT5_BODY,
  },
  {
    id: "unit6",
    unitId: "unit6",
    title: "Unit 6 — FOOD & DRINK (Konu anlatımı & ünite soruları)",
    body: UNIT6_BODY,
  },
  {
    id: "unit7-empty",
    unitId: "unit7",
    title: "Unit 7 — içerik eklenecek",
    body: PLACEHOLDER,
  },
  {
    id: "unit8-empty",
    unitId: "unit8",
    title: "Unit 8 — içerik eklenecek",
    body: PLACEHOLDER,
  },
];

export function getTopicById(id: string): TopicItem | undefined {
  return TOPICS.find((t) => t.id === id);
}

export function getTopicSections(): {
  title: string;
  unitId: string;
  data: TopicItem[];
}[] {
  return UNITS.map((u) => ({
    title: u.label,
    unitId: u.id,
    data: TOPICS.filter((t) => t.unitId === u.id),
  }));
}
