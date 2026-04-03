import { useState } from "react";
import { Text, TextInput, ScrollView, Pressable } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../../src/components/Screen";
import { PrimaryButton } from "../../../src/components/PrimaryButton";
import { extractWordsFromConversation } from "../../../src/services/claude";
import { insertWord } from "../../../src/db/words";
import { useUserStore } from "../../../src/stores/user";
import { AiGateBanner } from "../../../src/components/AiGateBanner";
import { useAiAvailable } from "../../../src/hooks/useAiAvailable";
import type { GeneratedWordPayload } from "../../../src/types";

export default function ImportWordsScreen() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<GeneratedWordPayload[]>([]);
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const apiKey = useUserStore((s) => s.apiKey);
  const level = useUserStore((s) => s.level);
  const aiAvailable = useAiAvailable();

  const onExtract = async () => {
    if (!apiKey) {
      setError("API anahtarı yok. Ayarlar’dan ekleyin.");
      return;
    }
    if (!text.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const list = await extractWordsFromConversation(apiKey, text, level);
      setCandidates(list);
      setPicked(new Set(list.map((_, i) => i)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Import failed.");
    } finally {
      setLoading(false);
    }
  };

  const toggle = (i: number) => {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  const onImport = async () => {
    setLoading(true);
    try {
      for (let i = 0; i < candidates.length; i++) {
        if (!picked.has(i)) continue;
        const c = candidates[i];
        await insertWord({
          word: c.word,
          translation_tr: c.translation_tr,
          definition_en: c.definition_en,
          example_sentences: c.example_sentences,
          level: c.level,
          source: "conversation_import",
        });
      }
      router.back();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <AiGateBanner />
      <Text className="text-muted mb-2">
        Paste a conversation export or any English text.
      </Text>
      <TextInput
        className="bg-surface text-white rounded-ui px-4 py-3 mb-4 border border-gray-700 min-h-[120px]"
        placeholder="Paste text…"
        placeholderTextColor="#9E9E9E"
        value={text}
        onChangeText={setText}
        multiline
      />
      <PrimaryButton
        title="Extract words"
        onPress={onExtract}
        loading={loading}
        disabled={!aiAvailable}
      />
      {error ? <Text className="text-error mt-2">{error}</Text> : null}
      {candidates.length > 0 ? (
        <>
          <Text className="text-white mt-6 mb-2">Select words to import</Text>
          <ScrollView className="max-h-80">
            {candidates.map((c, i) => (
              <Pressable
                key={i}
                onPress={() => toggle(i)}
                className={`rounded-ui p-3 mb-2 border ${
                  picked.has(i) ? "border-primary bg-surface" : "border-gray-700"
                }`}
              >
                <Text className="text-white font-semibold">{c.word}</Text>
                <Text className="text-muted text-sm">{c.translation_tr}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <PrimaryButton title="Import selected" onPress={onImport} loading={loading} />
        </>
      ) : null}
    </Screen>
  );
}
