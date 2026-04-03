import { useEffect, useState, useCallback } from "react";
import { Text, TextInput } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Animated, { FadeInRight } from "react-native-reanimated";
import { Screen } from "../../../src/components/Screen";
import { PrimaryButton } from "../../../src/components/PrimaryButton";
import { loadQuizQueue } from "../../../src/hooks/useSRS";
import { generateFillBlank } from "../../../src/services/claude";
import { recordQuizOutcome } from "../../../src/services/quiz-outcome";
import { useQuizStore } from "../../../src/stores/quiz";
import { useUserStore } from "../../../src/stores/user";
import { AiGateBanner } from "../../../src/components/AiGateBanner";
import { useAiAvailable } from "../../../src/hooks/useAiAvailable";
import type { WordWithSrs } from "../../../src/types";
import { buildOfflineCloze } from "../../../src/utils/cloze";
import { levenshtein, normalizeAnswer } from "../../../src/utils/levenshtein";

export default function FillBlankQuiz() {
  const apiKey = useUserStore((s) => s.apiKey);
  const aiAvailable = useAiAvailable();
  const level = useUserStore((s) => s.level);
  const startSession = useQuizStore((s) => s.startSession);
  const queue = useQuizStore((s) => s.queue);
  const index = useQuizStore((s) => s.index);
  const next = useQuizStore((s) => s.next);
  const pushResult = useQuizStore((s) => s.pushResult);

  const [sentence, setSentence] = useState("");
  const [answer, setAnswer] = useState("");
  const [expected, setExpected] = useState("");
  const [full, setFull] = useState("");
  const [expl, setExpl] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);

  const current = queue[index] ?? null;

  const loadQ = useCallback(
    async (cw: WordWithSrs) => {
      setLoading(true);
      setRevealed(false);
      setAnswer("");
      try {
        if (apiKey) {
          const fb = await generateFillBlank(apiKey, cw.word, level);
          setSentence(fb.sentence_with_gap);
          setExpected(fb.answer);
          setFull(fb.full_sentence);
          setExpl(fb.explanation);
          setOffline(false);
        } else {
          const fb = buildOfflineCloze(cw);
          setSentence(fb.sentence_with_gap);
          setExpected(fb.answer);
          setFull(fb.full_sentence);
          setExpl(fb.explanation + " (offline mode)");
          setOffline(true);
        }
      } catch {
        const fb = buildOfflineCloze(cw);
        setSentence(fb.sentence_with_gap);
        setExpected(fb.answer);
        setFull(fb.full_sentence);
        setExpl(fb.explanation + " (offline mode)");
        setOffline(true);
      } finally {
        setLoading(false);
      }
    },
    [apiKey, level]
  );

  useEffect(() => {
    void (async () => {
      const q = await loadQuizQueue(25);
      if (q.length === 0) {
        router.back();
        return;
      }
      startSession(q, "fill_blank");
    })();
  }, [startSession]);

  useEffect(() => {
    if (current) void loadQ(current);
  }, [current, loadQ]);

  const onSubmit = async () => {
    if (!current || revealed) return;
    const n1 = normalizeAnswer(answer);
    const n2 = normalizeAnswer(expected);
    const dist = levenshtein(n1, n2);
    const ok = dist <= 1;
    setRevealed(true);
    if (ok) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
    const fb = ok
      ? full + "\n" + expl
      : `${full}\n${expl}`;
    await recordQuizOutcome({
      wordId: current.id,
      mode: "fill_blank",
      correct: ok,
      userAnswer: answer,
    });
    pushResult({
      wordId: current.id,
      word: current.word,
      correct: ok,
      feedback: fb,
    });
  };

  const onNext = () => {
    if (index + 1 >= queue.length) {
      router.replace({
        pathname: "/(tabs)/quiz/results",
        params: { mode: "fill_blank" },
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
      {!aiAvailable ? <AiGateBanner /> : null}
      {offline ? (
        <Text className="text-muted text-xs mb-2">
          API anahtarı yok veya ağ hatası — cümle çevrimdışı (AI’sız) üretildi.
        </Text>
      ) : null}
      <Text className="text-muted mb-2">
        {index + 1} / {queue.length}
      </Text>
      {loading ? (
        <Text className="text-white">Preparing…</Text>
      ) : (
        <Animated.View entering={FadeInRight}>
          <Text className="text-white text-lg mb-6">{sentence}</Text>
          <TextInput
            className="bg-surface text-white rounded-ui px-4 py-3 mb-4 border border-gray-700"
            placeholder="Type the missing word"
            placeholderTextColor="#9E9E9E"
            value={answer}
            onChangeText={setAnswer}
            editable={!revealed}
            autoCapitalize="none"
          />
          {revealed ? (
            <Text className="text-muted mb-4">{full}</Text>
          ) : null}
        </Animated.View>
      )}
      {!revealed ? (
        <PrimaryButton title="Check" onPress={() => void onSubmit()} />
      ) : (
        <PrimaryButton
          title={index + 1 >= queue.length ? "See results" : "Next"}
          onPress={onNext}
        />
      )}
    </Screen>
  );
}
