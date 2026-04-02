import Animated, { FadeInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { ScrollView, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen } from "../../../src/components/Screen";
import {
  TopicModuleCard,
  TopicQuestionsBlock,
} from "../../../src/components/TopicDocumentContent";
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
          colors={["#252538", "#1A1A28", "#12121a"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            borderRadius: 16,
            padding: 18,
            borderWidth: 1,
            borderColor: "#3D3D55",
          }}
        >
          <View className="flex-row items-center mb-2">
            <LinearGradient
              colors={["#6C63FF", "#4B44CC"]}
              style={{
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 8,
                marginRight: 10,
              }}
            >
              <Text style={{ color: "#fff", fontSize: 11, fontWeight: "800" }}>
                KONU
              </Text>
            </LinearGradient>
            <Text className="text-muted text-xs flex-1">
              Modül kartları · vurgulu okuma
            </Text>
          </View>
          <Text className="text-white text-2xl font-bold leading-8">
            {topic.title}
          </Text>
          <Text className="text-[#A0A0B8] mt-2 text-sm leading-5">
            Her modül renkli şerit ve gradient kartta. Metinde çift yıldız ile
            işaretlenen kısımlar kalın gösterilir.
          </Text>
        </LinearGradient>

        <View className="mt-4">
          {modules.length ? (
            modules.map((m, idx) => (
              <Animated.View
                key={`${m.title}-${idx}`}
                entering={FadeInDown.delay(idx * 60).duration(380)}
              >
                <TopicModuleCard
                  title={m.title}
                  content={m.content}
                  index={idx}
                />
              </Animated.View>
            ))
          ) : (
            <View className="bg-surface border border-gray-800 rounded-card p-4 mb-3">
              <Text className="text-white mb-2">
                İçerik formatı beklenmedik. Ham metin:
              </Text>
              <Text className="text-muted text-sm whitespace-pre-wrap">
                {topic.body}
              </Text>
            </View>
          )}
        </View>

        {questions.length ? (
          <Animated.View entering={FadeInDown.delay(40).duration(380)}>
            <TopicQuestionsBlock questions={questions} accent="#6C63FF" />
          </Animated.View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}
