import { useEffect, useState, useCallback } from "react";
import { Text, Pressable } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Animated, { FadeInRight } from "react-native-reanimated";
import { Screen } from "../../../src/components/Screen";
import { PrimaryButton } from "../../../src/components/PrimaryButton";
import { loadQuizQueue } from "../../../src/hooks/useSRS";
import { getRandomWordsByLevel } from "../../../src/db/words";
import { recordQuizOutcome } from "../../../src/services/quiz-outcome";
import { useQuizStore } from "../../../src/stores/quiz";
import type { WordWithSrs } from "../../../src/types";
import { parseLevel } from "../../../src/utils/level-utils";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function MultipleChoiceQuiz() {
  const startSession = useQuizStore((s) => s.startSession);
  const queue = useQuizStore((s) => s.queue);
  const index = useQuizStore((s) => s.index);
  const next = useQuizStore((s) => s.next);
  const pushResult = useQuizStore((s) => s.pushResult);
  const [options, setOptions] = useState<string[]>([]);
  const [correctTr, setCorrectTr] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [explain, setExplain] = useState<string | null>(null);

  const current = queue[index] ?? null;

  const setupQuestion = useCallback(async (cw: WordWithSrs) => {
    const level = parseLevel(cw.level);
    const others = await getRandomWordsByLevel(level, 12);
    const distractors = others
      .filter(
        (o) =>
          o.id !== cw.id &&
          o.translation_tr &&
          o.translation_tr !== cw.translation_tr
      )
      .slice(0, 3)
      .map((o) => o.translation_tr as string);
    while (distractors.length < 3) {
      distractors.push(`(${cw.word}) alt`);
    }
    const tr = cw.translation_tr ?? cw.word;
    setCorrectTr(tr);
    setOptions(shuffle([tr, ...distractors.slice(0, 3)]));
    setRevealed(false);
    setPicked(null);
    setExplain(null);
  }, []);

  useEffect(() => {
    void (async () => {
      const q = await loadQuizQueue(25);
      if (q.length === 0) {
        router.back();
        return;
      }
      startSession(q, "multiple_choice");
    })();
  }, [startSession]);

  useEffect(() => {
    if (current) void setupQuestion(current);
  }, [current, setupQuestion]);

  const onPick = async (i: number) => {
    if (revealed || !current) return;
    const opt = options[i];
    const ok = opt === correctTr;
    setPicked(i);
    setRevealed(true);
    if (ok) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
    const fb = ok ? "Great!" : `Correct answer: ${correctTr}`;
    setExplain(fb);
    await recordQuizOutcome({
      wordId: current.id,
      mode: "multiple_choice",
      correct: ok,
      userAnswer: opt,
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
        params: { mode: "multiple_choice" },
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
      <Text className="text-muted mb-2">
        {index + 1} / {queue.length}
      </Text>
      <Animated.View entering={FadeInRight}>
        <Text className="text-2xl font-bold text-white mb-8">{current.word}</Text>
        <Text className="text-muted mb-4">Choose the Turkish translation</Text>
        {options.map((opt, i) => {
          const wrong = revealed && picked === i && opt !== correctTr;
          const right = revealed && opt === correctTr;
          return (
            <Pressable
              key={`${opt}-${i}`}
              onPress={() => void onPick(i)}
              className={`rounded-ui px-4 py-3 mb-2 border ${
                wrong
                  ? "border-error"
                  : right
                    ? "border-success"
                    : "border-gray-600 bg-surface"
              }`}
            >
              <Text className="text-white">{opt}</Text>
            </Pressable>
          );
        })}
        {revealed && explain ? (
          <Text className="text-muted mt-2 mb-4">{explain}</Text>
        ) : null}
      </Animated.View>
      {revealed ? (
        <PrimaryButton
          title={index + 1 >= queue.length ? "See results" : "Next"}
          onPress={onNext}
        />
      ) : null}
    </Screen>
  );
}
