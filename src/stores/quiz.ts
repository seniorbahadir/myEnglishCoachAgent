import { create } from "zustand";
import type { QuizMode, WordWithSrs } from "../types";

export interface QuizResultItem {
  wordId: number;
  word: string;
  correct: boolean;
  feedback?: string;
}

interface QuizState {
  mode: QuizMode | null;
  queue: WordWithSrs[];
  index: number;
  results: QuizResultItem[];
  sessionStartedAt: string | null;
  setMode: (m: QuizMode | null) => void;
  setQueue: (q: WordWithSrs[]) => void;
  startSession: (queue: WordWithSrs[], mode: QuizMode) => void;
  next: () => void;
  reset: () => void;
  pushResult: (r: QuizResultItem) => void;
}

export const useQuizStore = create<QuizState>((set, get) => ({
  mode: null,
  queue: [],
  index: 0,
  results: [],
  sessionStartedAt: null,

  setMode: (m) => set({ mode: m }),

  setQueue: (q) => set({ queue: q, index: 0, results: [] }),

  startSession: (queue, mode) =>
    set({
      queue,
      mode,
      index: 0,
      results: [],
      sessionStartedAt: new Date().toISOString(),
    }),

  next: () => set((s) => ({ index: s.index + 1 })),

  reset: () =>
    set({
      mode: null,
      queue: [],
      index: 0,
      results: [],
      sessionStartedAt: null,
    }),

  pushResult: (r) => set((s) => ({ results: [...s.results, r] })),
}));
