import { useUserStore } from "../stores/user";

/** Anthropic API anahtarı varsa yapay zeka özellikleri kullanılabilir. */
export function useAiAvailable(): boolean {
  const apiKey = useUserStore((s) => s.apiKey);
  return Boolean(apiKey?.trim());
}
