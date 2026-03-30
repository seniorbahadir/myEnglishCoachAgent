import { Text, View, ScrollView } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Screen } from "../../../src/components/Screen";
import { PrimaryButton } from "../../../src/components/PrimaryButton";
import { useQuizStore } from "../../../src/stores/quiz";

export default function QuizResultsScreen() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const results = useQuizStore((s) => s.results);
  const reset = useQuizStore((s) => s.reset);

  const correct = results.filter((r) => r.correct).length;
  const total = results.length;

  return (
    <Screen>
      <Text className="text-2xl font-bold text-white mb-2">Session results</Text>
      <Text className="text-muted mb-4">
        {mode ?? "quiz"} · {correct}/{total} correct
      </Text>
      <ScrollView className="flex-1 mb-4">
        {results.map((r, i) => (
          <View
            key={`${r.wordId}-${i}`}
            className="bg-surface rounded-ui p-3 mb-2 border border-gray-800"
          >
            <Text className="text-white font-semibold">{r.word}</Text>
            <Text className={r.correct ? "text-success" : "text-error"}>
              {r.correct ? "Correct" : "Incorrect"}
            </Text>
            {r.feedback ? (
              <Text className="text-muted text-sm mt-1">{r.feedback}</Text>
            ) : null}
          </View>
        ))}
      </ScrollView>
      <PrimaryButton
        title="Done"
        onPress={() => {
          reset();
          router.replace("/(tabs)/quiz");
        }}
      />
    </Screen>
  );
}
