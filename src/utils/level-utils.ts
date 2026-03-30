import type { CEFRLevel } from "../types";

const ORDER: CEFRLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

export function parseLevel(s: string | null | undefined): CEFRLevel {
  if (!s) return "B1";
  const up = s.toUpperCase() as CEFRLevel;
  return ORDER.includes(up) ? up : "B1";
}

export function levelUp(current: CEFRLevel): CEFRLevel {
  const i = ORDER.indexOf(current);
  return i < ORDER.length - 1 ? ORDER[i + 1] : current;
}

export function levelDown(current: CEFRLevel): CEFRLevel {
  const i = ORDER.indexOf(current);
  return i > 0 ? ORDER[i - 1] : current;
}
