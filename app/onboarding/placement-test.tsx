import { useState, useCallback, useEffect } from "react";
import { Text, View, Pressable } from "react-native";
import { router } from "expo-router";
import Animated, { FadeInRight } from "react-native-reanimated";
import { Screen } from "../../src/components/Screen";
import { PrimaryButton } from "../../src/components/PrimaryButton";
import {
  generatePlacementQuestion,
  estimateLevelFromPlacement,
} from "../../src/services/claude";
import { useUserStore } from "../../src/stores/user";
import { AiGateBanner } from "../../src/components/AiGateBanner";
import type { CEFRLevel, PlacementQuestionPayload } from "../../src/types";

const TOTAL = 20;

export default function PlacementTestScreen() {
  const apiKey = useUserStore((s) => s.apiKey);
  const setLevel = useUserStore((s) => s.setLevel);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [question, setQuestion] = useState<PlacementQuestionPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [answersLog, setAnswersLog] = useState<string[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  const targetBand = useCallback((): string => {
    const correct = answersLog.filter((a) => a.startsWith("correct")).length;
    const answered = answersLog.length;
    const ratio = answered > 0 ? correct / answered : 0.5;
    if (ratio > 0.75) return "B2-C1";
    if (ratio > 0.5) return "B1-B2";
    if (ratio > 0.35) return "A2-B1";
    return "A1-A2";
  }, [answersLog]);

  const loadQuestion = useCallback(async () => {
    if (!apiKey) {
      setError("Missing API key.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    setSelected(null);
    setRevealed(false);
    try {
      const ctx = `Previous performance: ${answersLog.slice(-5).join("; ")}`;
      const q = await generatePlacementQuestion(apiKey, ctx, targetBand());
      setQuestion(q);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load question.");
    } finally {
      setLoading(false);
    }
  }, [apiKey, answersLog, targetBand]);

  useEffect(() => {
    void loadQuestion();
  }, [index]);

  const onPick = (i: number) => {
    if (revealed || !question) return;
    setSelected(i);
    setRevealed(true);
    const ok = i === question.correct_index;
    const line = `${ok ? "correct" : "wrong"}: ${question.question.slice(0, 80)}`;
    setAnswersLog((prev) => [...prev, line]);
  };

  const onSkip = () => {
    router.replace("/(tabs)");
  };

  const onNext = async () => {
    if (index + 1 >= TOTAL) {
      setLoading(true);
      try {
        const summary = answersLog.join("\n");
        const level = await estimateLevelFromPlacement(apiKey ?? "", summary);
        await setLevel(level as CEFRLevel);
        router.replace("/(tabs)");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not finish placement.");
      } finally {
        setLoading(false);
      }
      return;
    }
    setIndex((n) => n + 1);
  };

  if (error && !question && !loading) {
    return (
      <Screen>
        <AiGateBanner />
        <Text className="text-error mb-4">{error}</Text>
        <PrimaryButton title="Tekrar dene" onPress={() => void loadQuestion()} />
      </Screen>
    );
  }

  return (
    <Screen>
      <AiGateBanner />
      <View className="flex-row justify-end mb-4">
        <Pressable onPress={onSkip}>
          <Text className="text-primary">Ana menüye atla</Text>
        </Pressable>
      </View>
      <Text className="text-muted mb-2">
        Seviye testi {Math.min(index + 1, TOTAL)} / {TOTAL}
      </Text>
      {loading && !question ? (
        <Text className="text-white">Soru yükleniyor…</Text>
      ) : null}
      {question ? (
        <Animated.View entering={FadeInRight} className="mb-6">
          <Text className="text-white text-lg mb-6">{question.question}</Text>
          {question.options.map((opt, i) => {
            const wrong =
              revealed && selected === i && i !== question.correct_index;
            const right = revealed && i === question.correct_index;
            return (
              <Pressable
                key={i}
                onPress={() => onPick(i)}
                className={`rounded-ui px-4 py-3 mb-2 border ${
                  wrong
                    ? "border-error bg-red-900/30"
                    : right
                      ? "border-success bg-green-900/30"
                      : "border-gray-600 bg-surface"
                }`}
              >
                <Text className="text-white">{opt}</Text>
              </Pressable>
            );
          })}
          {revealed ? (
            <Text className="text-muted mt-2">{question.explanation}</Text>
          ) : null}
        </Animated.View>
      ) : null}
      {error ? <Text className="text-error mb-2">{error}</Text> : null}
      {revealed ? (
        <PrimaryButton
          title={index + 1 >= TOTAL ? "Bitir" : "İleri"}
          onPress={() => void onNext()}
          loading={loading}
        />
      ) : null}
    </Screen>
  );
}
