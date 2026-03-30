import { create } from "zustand";
import { listWords } from "../db/words";
import type { WordRow } from "../types";

interface WordsState {
  words: WordRow[];
  loading: boolean;
  search: string;
  loadWords: (search?: string) => Promise<void>;
  setSearch: (s: string) => void;
}

export const useWordsStore = create<WordsState>((set) => ({
  words: [],
  loading: false,
  search: "",

  setSearch: (s: string) => set({ search: s }),

  loadWords: async (search?: string) => {
    set({ loading: true });
    try {
      const rows = await listWords(search);
      set({ words: rows });
    } finally {
      set({ loading: false });
    }
  },
}));
