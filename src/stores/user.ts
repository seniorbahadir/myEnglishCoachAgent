import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import {
  SECURE_ANTHROPIC_KEY,
  SECURE_API_KEY_STEP_DONE,
  SECURE_SESSION_USERNAME,
} from "../constants/secure";
import { ALLOWED_USERNAMES, normalizeUsername, validateCredentials } from "../auth/allowedUsers";
import { getUserProfile, upsertUserProfile } from "../db/profile";
import type { CEFRLevel } from "../types";
import { parseLevel } from "../utils/level-utils";

interface UserState {
  hydrated: boolean;
  sessionUsername: string | null;
  apiKeyStepComplete: boolean;
  name: string | null;
  level: CEFRLevel;
  onboardingComplete: boolean;
  apiKey: string | null;
  attemptsSinceLevelCheck: number;
  lastLevelSuggestion: string | null;
  hydrate: () => Promise<void>;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  completeApiKeyStep: () => Promise<void>;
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
  sessionUsername: null,
  apiKeyStepComplete: false,
  name: null,
  level: "B1",
  onboardingComplete: false,
  apiKey: null,
  attemptsSinceLevelCheck: 0,
  lastLevelSuggestion: null,

  hydrate: async () => {
    const profile = await getUserProfile();
    const key = await SecureStore.getItemAsync(SECURE_ANTHROPIC_KEY);
    let session = await SecureStore.getItemAsync(SECURE_SESSION_USERNAME);
    let stepDone = await SecureStore.getItemAsync(SECURE_API_KEY_STEP_DONE);

    if (!session && profile?.name) {
      const normalized = normalizeUsername(profile.name);
      if (
        ALLOWED_USERNAMES.has(normalized) &&
        (((profile.onboarding_complete ?? 0) === 1) || !!key)
      ) {
        await SecureStore.setItemAsync(SECURE_SESSION_USERNAME, normalized);
        await SecureStore.setItemAsync(SECURE_API_KEY_STEP_DONE, "1");
        session = normalized;
        stepDone = "1";
      }
    }

    const apiKeyStepComplete = stepDone === "1";
    const sessionUsername = session;
    const onboardingComplete =
      sessionUsername != null ||
      ((profile?.onboarding_complete ?? 0) === 1 && !!(key && profile?.name));

    set({
      hydrated: true,
      sessionUsername,
      apiKeyStepComplete,
      name: profile?.name ?? null,
      level: parseLevel(profile?.level),
      onboardingComplete,
      apiKey: key,
    });
  },

  login: async (username: string, password: string) => {
    if (!validateCredentials(username, password)) {
      throw new Error("Geçersiz kullanıcı adı veya şifre.");
    }
    const normalized = normalizeUsername(username);
    const displayName = username.trim();
    await SecureStore.setItemAsync(SECURE_SESSION_USERNAME, normalized);
    try {
      await SecureStore.deleteItemAsync(SECURE_API_KEY_STEP_DONE);
    } catch {
      /* yoksa sorun değil */
    }
    await upsertUserProfile({ name: displayName, onboarding_complete: 1 });
    set({
      sessionUsername: normalized,
      apiKeyStepComplete: false,
      name: displayName,
      onboardingComplete: true,
    });
  },

  logout: async () => {
    const del = async (key: string) => {
      try {
        await SecureStore.deleteItemAsync(key);
      } catch {
        /* yoksa sorun değil */
      }
    };
    await del(SECURE_SESSION_USERNAME);
    await del(SECURE_API_KEY_STEP_DONE);
    await del(SECURE_ANTHROPIC_KEY);
    set({
      sessionUsername: null,
      apiKeyStepComplete: false,
      apiKey: null,
      onboardingComplete: false,
      name: null,
    });
  },

  completeApiKeyStep: async () => {
    await SecureStore.setItemAsync(SECURE_API_KEY_STEP_DONE, "1");
    set({ apiKeyStepComplete: true });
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
