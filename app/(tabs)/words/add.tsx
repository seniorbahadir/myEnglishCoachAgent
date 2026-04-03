import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../../src/components/Screen";
import { PrimaryButton } from "../../../src/components/PrimaryButton";
import { fetchWordDefinition } from "../../../src/services/claude";
import { insertWord } from "../../../src/db/words";
import { useUserStore } from "../../../src/stores/user";
import { AiGateBanner } from "../../../src/components/AiGateBanner";
import { useAiAvailable } from "../../../src/hooks/useAiAvailable";

export default function AddWordScreen() {
  const [word, setWord] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const apiKey = useUserStore((s) => s.apiKey);
  const aiAvailable = useAiAvailable();

  const onSave = async () => {
    if (!apiKey) {
      setError("API anahtarı yok. Ayarlar’dan ekleyin.");
      return;
    }
    if (!word.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const def = await fetchWordDefinition(apiKey, word.trim());
      const id = await insertWord({
        word: word.trim(),
        translation_tr: def.translation_tr,
        definition_en: def.definition_en,
        example_sentences: def.example_sentences,
        level: def.level,
        source: "manual",
      });
      router.replace(`/(tabs)/words/${id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to add word.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <AiGateBanner />
      <Text className="text-white mb-2">English word or phrase</Text>
      <TextInput
        className="bg-surface text-white rounded-ui px-4 py-3 mb-4 border border-gray-700"
        placeholder="e.g. resilient"
        placeholderTextColor="#9E9E9E"
        value={word}
        onChangeText={setWord}
        autoCapitalize="none"
      />
      {error ? <Text className="text-error mb-2">{error}</Text> : null}
      <PrimaryButton
        title="Fetch definition & save"
        onPress={onSave}
        loading={loading}
        disabled={!aiAvailable}
      />
    </Screen>
  );
}
