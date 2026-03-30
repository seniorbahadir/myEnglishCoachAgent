import { useCallback, useState } from "react";
import { Text, View, ScrollView } from "react-native";
import { useLocalSearchParams, useFocusEffect } from "expo-router";
import { Screen } from "../../../src/components/Screen";
import { getWordById, getExampleSentences } from "../../../src/db/words";
import { getWordStats } from "../../../src/db/attempts";
import type { WordWithSrs } from "../../../src/types";

export default function WordDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [word, setWord] = useState<WordWithSrs | null>(null);
  const [stats, setStats] = useState<{
    attempts: number;
    correct: number;
    incorrect: number;
    streak: number;
    last_seen: string | null;
  } | null>(null);

  useFocusEffect(
    useCallback(() => {
      const wid = Number(id);
      if (!Number.isFinite(wid)) return;
      void (async () => {
        const w = await getWordById(wid);
        setWord(w);
        if (w) {
          const s = await getWordStats(wid);
          setStats(s);
        }
      })();
    }, [id])
  );

  if (!word) {
    return (
      <Screen>
        <Text className="text-muted">Loading…</Text>
      </Screen>
    );
  }

  const examples = getExampleSentences(word);

  return (
    <ScrollView className="flex-1">
      <Screen>
        <Text className="text-2xl font-bold text-white mb-1">{word.word}</Text>
        <Text className="text-primary mb-4">{word.level}</Text>
        <Text className="text-white mb-2">{word.translation_tr}</Text>
        <Text className="text-muted mb-6">{word.definition_en}</Text>
        <Text className="text-white font-semibold mb-2">Examples</Text>
        {examples.map((ex, i) => (
          <Text key={i} className="text-muted mb-2">
            • {ex}
          </Text>
        ))}
        <View className="bg-surface rounded-card p-4 mt-6 border border-gray-800">
          <Text className="text-white font-semibold mb-2">SRS</Text>
          <Text className="text-muted">
            Next review: {word.srs.next_review_at ?? "—"}
          </Text>
          <Text className="text-muted">
            Interval: {word.srs.interval_days}d · Ease:{" "}
            {word.srs.ease_factor.toFixed(2)}
          </Text>
        </View>
        {stats ? (
          <View className="bg-surface rounded-card p-4 mt-4 border border-gray-800">
            <Text className="text-white font-semibold mb-2">Stats</Text>
            <Text className="text-muted">
              Attempts: {stats.attempts} · Correct: {stats.correct} · Wrong:{" "}
              {stats.incorrect}
            </Text>
            <Text className="text-muted">Streak: {stats.streak}</Text>
          </View>
        ) : null}
      </Screen>
    </ScrollView>
  );
}
