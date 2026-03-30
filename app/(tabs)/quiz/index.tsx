import { Text, Pressable } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../../src/components/Screen";

const modes = [
  { title: "Multiple choice", path: "/(tabs)/quiz/multiple-choice" as const },
  { title: "Fill in the blank", path: "/(tabs)/quiz/fill-blank" as const },
  { title: "Written answer", path: "/(tabs)/quiz/written" as const },
];

export default function QuizHubScreen() {
  return (
    <Screen>
      <Text className="text-2xl font-bold text-white mb-2">Quiz modes</Text>
      <Text className="text-muted mb-6">
        Words due for review are prioritized automatically (SRS).
      </Text>
      {modes.map((m) => (
        <Pressable
          key={m.path}
          className="bg-surface rounded-card p-4 mb-3 border border-gray-800 active:opacity-90"
          onPress={() => router.push(m.path)}
        >
          <Text className="text-white text-lg font-semibold">{m.title}</Text>
          <Text className="text-muted text-sm">SRS-ordered queue</Text>
        </Pressable>
      ))}
      <Text className="text-muted text-sm mt-4">
        Conversation practice lives under the Chat tab (online only).
      </Text>
    </Screen>
  );
}
