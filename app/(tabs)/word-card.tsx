import { useState, useCallback } from "react";
import {
  Text,
  TextInput,
  View,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Screen } from "../../src/components/Screen";
import { PrimaryButton } from "../../src/components/PrimaryButton";
import { getRandomWord } from "../../src/db/words";
import { evaluateSentenceUsage } from "../../src/services/claude";
import { useUserStore } from "../../src/stores/user";
import { AiGateBanner } from "../../src/components/AiGateBanner";
import type { WordRow } from "../../src/types";

export default function WordCardScreen() {
  const apiKey = useUserStore((s) => s.apiKey);
  const [word, setWord] = useState<WordRow | null>(null);
  const [meaningTr, setMeaningTr] = useState("");
  const [sentenceEn, setSentenceEn] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [corrected, setCorrected] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingWord, setLoadingWord] = useState(true);

  const loadWord = useCallback(async () => {
    setLoadingWord(true);
    setMeaningTr("");
    setSentenceEn("");
    setFeedback(null);
    setCorrected(null);
    const w = await getRandomWord();
    setWord(w);
    setLoadingWord(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadWord();
    }, [loadWord])
  );

  const onCheck = async () => {
    if (!word || !apiKey || !sentenceEn.trim()) return;
    setLoading(true);
    setFeedback(null);
    setCorrected(null);
    try {
      const r = await evaluateSentenceUsage(
        apiKey,
        word.word,
        meaningTr.trim() || "(yazılmadı)",
        sentenceEn.trim()
      );
      setFeedback(r.feedback_tr);
      setCorrected(r.corrected_sentence_en);
    } catch (e) {
      setFeedback(
        e instanceof Error ? e.message : "Kontrol başarısız. İnternet ve API anahtarını kontrol et."
      );
    } finally {
      setLoading(false);
    }
  };

  if (loadingWord) {
    return (
      <Screen>
        <ActivityIndicator color="#6C63FF" />
      </Screen>
    );
  }

  if (!word) {
    return (
      <Screen>
        <Text className="text-white text-lg mb-4">
          Henüz kelime yok. Önce Kelimeler sekmesinden kelime ekle veya ana sayfadan başlangıç seti üret.
        </Text>
        <PrimaryButton title="Kelimelere git" onPress={() => router.push("/(tabs)/words")} />
      </Screen>
    );
  }

  return (
    <ScrollView className="flex-1">
      <Screen>
        <AiGateBanner />
        <Text className="text-muted mb-2">Kelime kartı</Text>
        <Text className="text-3xl font-bold text-primary mb-6">{word.word}</Text>

        <Text className="text-white mb-2">Türkçe anlamını yaz</Text>
        <TextInput
          className="bg-surface text-white rounded-ui px-4 py-3 mb-4 border border-gray-700"
          placeholder="Örn: dayanıklı"
          placeholderTextColor="#9E9E9E"
          value={meaningTr}
          onChangeText={setMeaningTr}
        />

        <Text className="text-white mb-2">Bu kelimeyi kullanan bir İngilizce örnek cümle yaz</Text>
        <TextInput
          className="bg-surface text-white rounded-ui px-4 py-3 mb-4 border border-gray-700 min-h-[100px]"
          placeholder="Örn: She is a resilient person."
          placeholderTextColor="#9E9E9E"
          value={sentenceEn}
          onChangeText={setSentenceEn}
          multiline
          autoCapitalize="sentences"
        />

        <PrimaryButton
          title="Yapay zeka ile kontrol et"
          onPress={() => void onCheck()}
          loading={loading}
          disabled={!apiKey || !sentenceEn.trim()}
        />

        {!apiKey ? (
          <Text className="text-error mt-3 text-sm">
            API anahtarı yok. Ayarlar → anahtar gir.
          </Text>
        ) : null}

        {feedback ? (
          <View className="mt-6 bg-surface rounded-card p-4 border border-gray-800">
            <Text className="text-white mb-2">{feedback}</Text>
            {corrected ? (
              <Text className="text-muted">
                Önerilen cümle: {corrected}
              </Text>
            ) : null}
          </View>
        ) : null}

        <View className="mt-8 mb-8">
          <PrimaryButton
            title="Başka kelime"
            onPress={() => void loadWord()}
            variant="outline"
          />
        </View>
      </Screen>
    </ScrollView>
  );
}
