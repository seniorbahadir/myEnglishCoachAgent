import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import { SECURE_ANTHROPIC_KEY } from "../constants/secure";
import { getUserProfile, upsertUserProfile } from "../db/profile";
import type { CEFRLevel } from "../types";
import { parseLevel } from "../utils/level-utils";

interface UserState {
  hydrated: boolean;
  name: string | null;
  level: CEFRLevel;
  onboardingComplete: boolean;
  apiKey: string | null;
  attemptsSinceLevelCheck: number;
  lastLevelSuggestion: string | null;
  hydrate: () => Promise<void>;
  setApiKey: (key: string) => Promise<void>;
  getApiKey: () => Promise<string | null>;
  setName: (name: string) => Promise<void>;
  setLevel: (level: CEFRLevel) => Promise<void>;
  completeOnboarding: () => Promise<void>;
  incrementAttemptsForLevel: () => number;
  resetAttemptsCounter: () => void;
  setLevelSuggestion: (msg: string | null) => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  hydrated: false,
  name: null,
  level: "B1",
  onboardingComplete: false,
  apiKey: null,
  attemptsSinceLevelCheck: 0,
  lastLevelSuggestion: null,

  hydrate: async () => {
    const profile = await getUserProfile();
    const key = await SecureStore.getItemAsync(SECURE_ANTHROPIC_KEY);
    let onboardingComplete = (profile?.onboarding_complete ?? 0) === 1;
    if (key && profile?.name) {
      onboardingComplete = true;
      if ((profile?.onboarding_complete ?? 0) === 0) {
        await upsertUserProfile({ onboarding_complete: 1 });
      }
    }
    set({
      hydrated: true,
      name: profile?.name ?? null,
      level: parseLevel(profile?.level),
      onboardingComplete,
      apiKey: key,
    });
  },

  setApiKey: async (key: string) => {
    await SecureStore.setItemAsync(SECURE_ANTHROPIC_KEY, key);
    set({ apiKey: key });
  },

  getApiKey: async () => {
    const k = await SecureStore.getItemAsync(SECURE_ANTHROPIC_KEY);
    set({ apiKey: k });
    return k;
  },

  setName: async (name: string) => {
    await upsertUserProfile({ name });
    set({ name });
  },

  setLevel: async (level: CEFRLevel) => {
    await upsertUserProfile({ level });
    set({ level });
  },

  completeOnboarding: async () => {
    await upsertUserProfile({ onboarding_complete: 1 });
    set({ onboardingComplete: true });
  },

  incrementAttemptsForLevel: () => {
    const next = get().attemptsSinceLevelCheck + 1;
    set({ attemptsSinceLevelCheck: next });
    return next;
  },

  resetAttemptsCounter: () => set({ attemptsSinceLevelCheck: 0 }),

  setLevelSuggestion: (msg: string | null) => {
    set({ lastLevelSuggestion: msg });
  },
}));
