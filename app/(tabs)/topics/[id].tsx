import Animated, { FadeInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { ScrollView, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen } from "../../../src/components/Screen";
import { getTopicById } from "../../../src/content/topics";

function splitExplanationAndQuestions(body: string): {
  explanationText: string;
  questionsText: string;
} {
  const raw = body.replace(/\r\n/g, "\n").trim();
  const expMarker = "[EXPLANATION]";
  const qMarker = "[QUESTIONS]";
  const expIndex = raw.indexOf(expMarker);
  const qIndex = raw.indexOf(qMarker);

  if (expIndex >= 0) {
    if (qIndex >= 0) {
      return {
        explanationText: raw.slice(expIndex + expMarker.length, qIndex).trim(),
        questionsText: raw.slice(qIndex + qMarker.length).trim(),
      };
    }
    return {
      explanationText: raw.slice(expIndex + expMarker.length).trim(),
      questionsText: "",
    };
  }

  // Backward compatible: marker yoksa komple içerik “açıklama” olarak göster.
  return { explanationText: raw, questionsText: "" };
}

type ExplanationModule = { title: string; content: string };

function parseModules(explanationText: string): ExplanationModule[] {
  const text = explanationText.trim();
  if (!text) return [];

  const lines = text.split("\n");
  const modules: ExplanationModule[] = [];
  let currentTitle = "Konu Anlatımı";
  let currentLines: string[] = [];

  const flush = () => {
    const content = currentLines.join("\n").trim();
    if (!content) return;
    modules.push({ title: currentTitle, content });
    currentLines = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("### ")) {
      flush();
      currentTitle = trimmed.slice("### ".length).trim();
      currentLines = [];
      continue;
    }
    currentLines.push(line);
  }
  flush();
  return modules;
}

function parseQuestions(questionsText: string): string[] {
  const raw = questionsText.trim();
  if (!raw) return [];
  const lines = raw
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const out: string[] = [];
  for (const line of lines) {
    const m = line.match(/^(\d+)[\.\)]\s*(.*)$/);
    if (m) {
      out.push(m[2].trim());
      continue;
    }
    if (line.startsWith("- ")) {
      out.push(line.slice(2).trim());
      continue;
    }
    out.push(line);
  }
  return out;
}

function RichContent({ text }: { text: string }) {
  const lines = text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trimEnd());

  return (
    <View>
      {lines.map((line, i) => {
        const t = line.trim();
        if (!t) {
          return <View key={i} style={{ height: 10 }} />;
        }
        if (t.startsWith("- ") || t.startsWith("• ")) {
          return (
            <View key={i} className="flex-row mb-1">
              <Text className="text-primary mr-2 mt-[3px]">•</Text>
              <Text className="text-white flex-1 leading-6">{t.slice(2)}</Text>
            </View>
          );
        }
        return (
          <Text key={i} className="text-white leading-6 mb-2">
            {t}
          </Text>
        );
      })}
    </View>
  );
}

export default function TopicDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const topic = id ? getTopicById(id) : undefined;
  const insets = useSafeAreaInsets();

  if (!topic) {
    return (
      <Screen>
        <Text className="text-muted">Konu bulunamadı.</Text>
      </Screen>
    );
  }

  const { explanationText, questionsText } = splitExplanationAndQuestions(
    topic.body
  );
  const modules = parseModules(explanationText);
  const questions = parseQuestions(questionsText);

  return (
    <Screen>
      <ScrollView
        className="flex-1"
        style={{ backgroundColor: "#0F0F14" }}
        contentContainerStyle={{
          paddingBottom: insets.bottom + 32,
          paddingTop: 8,
        }}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={["#1A1A24", "#0F0F14"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            borderRadius: 16,
            padding: 16,
            borderWidth: 1,
            borderColor: "#2A2A36",
          }}
        >
          <Text className="text-white text-2xl font-bold">{topic.title}</Text>
          <Text className="text-muted mt-1">
            Konu anlatımı + ünite soruları
          </Text>
        </LinearGradient>

        <View className="mt-4">
          {modules.length ? (
            modules.map((m, idx) => (
              <Animated.View
                key={`${m.title}-${idx}`}
                entering={FadeInDown.delay(idx * 60).duration(380)}
                className="bg-surface border border-gray-800 rounded-card p-4 mb-3"
              >
                <Text className="text-primary font-bold mb-2">{m.title}</Text>
                <RichContent text={m.content} />
              </Animated.View>
            ))
          ) : (
            <View className="bg-surface border border-gray-800 rounded-card p-4 mb-3">
              <Text className="text-white">
                İçerik formatı beklenmedik. Metin burada gösteriliyor.
              </Text>
              <RichContent text={topic.body} />
            </View>
          )}
        </View>

        {questions.length ? (
          <Animated.View
            entering={FadeInDown.delay(40).duration(380)}
            className="bg-surface border border-gray-800 rounded-card p-4 mb-6 mt-2"
          >
            <Text className="text-white text-lg font-bold mb-3">
              Ünite Soruları
            </Text>
            {questions.map((q, idx) => (
              <View
                key={idx}
                className="bg-background/20 border border-gray-800 rounded-ui p-3 mb-3"
              >
                <Text className="text-primary font-semibold mb-1">
                  {idx + 1}.
                </Text>
                <Text className="text-white leading-6">{q}</Text>
              </View>
            ))}
          </Animated.View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}
