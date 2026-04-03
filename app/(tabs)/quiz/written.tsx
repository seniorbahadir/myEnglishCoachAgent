import { useEffect, useState, useCallback } from "react";
import { Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Animated, { FadeInRight } from "react-native-reanimated";
import { Screen } from "../../../src/components/Screen";
import { PrimaryButton } from "../../../src/components/PrimaryButton";
import { loadQuizQueue } from "../../../src/hooks/useSRS";
import { evaluateWrittenAnswer } from "../../../src/services/claude";
import { recordQuizOutcome } from "../../../src/services/quiz-outcome";
import { useQuizStore } from "../../../src/stores/quiz";
import { useUserStore } from "../../../src/stores/user";
import { AiGateBanner } from "../../../src/components/AiGateBanner";
import type { WordWithSrs } from "../../../src/types";
import { levenshtein, normalizeAnswer } from "../../../src/utils/levenshtein";

export default function WrittenQuiz() {
  const apiKey = useUserStore((s) => s.apiKey);
  const startSession = useQuizStore((s) => s.startSession);
  const queue = useQuizStore((s) => s.queue);
  const index = useQuizStore((s) => s.index);
  const next = useQuizStore((s) => s.next);
  const pushResult = useQuizStore((s) => s.pushResult);

  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);

  const current = queue[index] ?? null;

  const setup = useCallback((cw: WordWithSrs) => {
    const useTr = Math.random() > 0.4;
    setPrompt(
      useTr
        ? `Translate to English (one word): ${cw.translation_tr ?? cw.word}`
        : `Type the English word for: ${cw.definition_en ?? cw.word}`
    );
    setAnswer("");
    setRevealed(false);
    setFeedback("");
  }, []);

  useEffect(() => {
    void (async () => {
      const q = await loadQuizQueue(25);
      if (q.length === 0) {
        router.back();
        return;
      }
      startSession(q, "written");
    })();
  }, [startSession]);

  useEffect(() => {
    if (current) setup(current);
  }, [current, setup]);

  const onSubmit = async () => {
    if (!current || revealed) return;
    setLoading(true);
    try {
      let ok = false;
      let fb = "";
      if (apiKey) {
        try {
          const ev = await evaluateWrittenAnswer(apiKey, current.word, answer);
          ok = ev.correct;
          fb =
            ev.feedback +
            (ev.better_alternatives.length
              ? "\nAlternatives: " + ev.better_alternatives.join(", ")
              : "");
        } catch {
          const n1 = normalizeAnswer(answer);
          const n2 = normalizeAnswer(current.word);
          ok = levenshtein(n1, n2) <= 1 || n1 === n2;
          fb = ok
            ? "Correct (offline check)."
            : `Expected something like "${current.word}" (offline fallback).`;
        }
      } else {
        const n1 = normalizeAnswer(answer);
        const n2 = normalizeAnswer(current.word);
        ok = levenshtein(n1, n2) <= 1 || n1 === n2;
        fb = ok
          ? "Correct (offline check)."
          : `Expected something like "${current.word}" (offline mode).`;
      }
      setRevealed(true);
      setFeedback(fb);
      if (ok) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
      await recordQuizOutcome({
        wordId: current.id,
        mode: "written",
        correct: ok,
        userAnswer: answer,
        aiFeedback: apiKey ? fb : null,
      });
      pushResult({
        wordId: current.id,
        word: current.word,
        correct: ok,
        feedback: fb,
      });
    } finally {
      setLoading(false);
    }
  };

  const onNext = () => {
    if (index + 1 >= queue.length) {
      router.replace({
        pathname: "/(tabs)/quiz/results",
        params: { mode: "written" },
      });
      return;
    }
    next();
  };

  if (!current) {
    return (
      <Screen>
        <Text className="text-white">Loading…</Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <AiGateBanner />
      <Text className="text-muted text-xs mb-2">
        API anahtarı yoksa cevaplar çevrimdışı (basit) kontrol ile değerlendirilir.
      </Text>
      <Text className="text-muted mb-2">
        {index + 1} / {queue.length}
      </Text>
      <Animated.View entering={FadeInRight}>
        <Text className="text-white text-lg mb-6">{prompt}</Text>
        <TextInput
          className="bg-surface text-white rounded-ui px-4 py-3 mb-4 border border-gray-700"
          placeholder="Your answer"
          placeholderTextColor="#9E9E9E"
          value={answer}
          onChangeText={setAnswer}
          editable={!revealed}
          autoCapitalize="none"
        />
        {revealed ? (
          <View className="mb-4">
            <Text className="text-muted">{feedback}</Text>
          </View>
        ) : null}
      </Animated.View>
      {!revealed ? (
        <PrimaryButton title="Submit" onPress={() => void onSubmit()} loading={loading} />
      ) : (
        <PrimaryButton
          title={index + 1 >= queue.length ? "See results" : "Next"}
          onPress={onNext}
        />
      )}
    </Screen>
  );
}
