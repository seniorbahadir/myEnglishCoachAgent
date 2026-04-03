import { useCallback, useState } from "react";
import { Text, View, ScrollView, Pressable } from "react-native";
import { router, useFocusEffect, type Href } from "expo-router";
import { LineChart } from "react-native-gifted-charts";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen } from "../../src/components/Screen";
import { PrimaryButton } from "../../src/components/PrimaryButton";
import { countDueToday } from "../../src/db/srs";
import { countWords, countWordsByLevel } from "../../src/db/words";
import { getDailyAccuracyLast7Days } from "../../src/db/attempts";
import { updateStreakIfNeeded } from "../../src/db/profile";
import { generateVocabularyWords } from "../../src/services/claude";
import { insertWord } from "../../src/db/words";
import { useUserStore } from "../../src/stores/user";
import { useAiAvailable } from "../../src/hooks/useAiAvailable";
import { AiGateBanner } from "../../src/components/AiGateBanner";

function MenuTile({
  title,
  subtitle,
  icon,
  delay,
  onPress,
}: {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  delay: number;
  onPress: () => void;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(380)}>
      <Pressable
        onPress={onPress}
        className="bg-surface rounded-card p-4 mb-3 border border-gray-800 active:opacity-85 flex-row items-center"
      >
        <LinearGradient
          colors={["#6C63FF33", "#6C63FF14"]}
          style={{
            width: 48,
            height: 48,
            borderRadius: 12,
            alignItems: "center",
            justifyContent: "center",
            marginRight: 12,
          }}
        >
          <Ionicons name={icon} size={26} color="#6C63FF" />
        </LinearGradient>
        <View className="flex-1">
          <Text className="text-white text-lg font-semibold">{title}</Text>
          <Text className="text-muted text-sm">{subtitle}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#9E9E9E" />
      </Pressable>
    </Animated.View>
  );
}

export default function HomeDashboard() {
  const name = useUserStore((s) => s.name);
  const level = useUserStore((s) => s.level);
  const apiKey = useUserStore((s) => s.apiKey);
  const aiAvailable = useAiAvailable();
  const suggestion = useUserStore((s) => s.lastLevelSuggestion);
  const insets = useSafeAreaInsets();
  const [due, setDue] = useState(0);
  const [totalWords, setTotalWords] = useState(0);
  const [byLevel, setByLevel] = useState<Record<string, number>>({});
  const [chartData, setChartData] = useState<{ value: number; label: string }[]>(
    []
  );
  const [streak, setStreak] = useState(0);
  const [genLoading, setGenLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void (async () => {
        const today = new Date().toISOString().slice(0, 10);
        const s = await updateStreakIfNeeded(today);
        setStreak(s);
        setDue(await countDueToday());
        setTotalWords(await countWords());
        setByLevel(await countWordsByLevel());
        const daily = await getDailyAccuracyLast7Days();
        setChartData(
          daily.map((d) => ({
            value: d.accuracy,
            label: d.date.slice(5),
          }))
        );
      })();
    }, [])
  );

  const onGenerateStarters = async () => {
    if (!apiKey) return;
    setGenLoading(true);
    try {
      const words = await generateVocabularyWords(apiKey, 8, level, "");
      for (const w of words) {
        await insertWord({
          word: w.word,
          translation_tr: w.translation_tr,
          definition_en: w.definition_en,
          example_sentences: w.example_sentences,
          level: w.level,
          source: "ai_generated",
        });
      }
      setTotalWords(await countWords());
    } finally {
      setGenLoading(false);
    }
  };

  const bottomPad = insets.bottom + 24;

  return (
    <Screen>
      <ScrollView
        className="flex-1 bg-background"
        style={{ backgroundColor: "#0F0F14" }}
        contentContainerStyle={{ paddingBottom: bottomPad }}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={["#1A1A24", "#12121a", "#0F0F14"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            borderRadius: 16,
            padding: 16,
            marginBottom: 16,
            borderWidth: 1,
            borderColor: "#2A2A36",
          }}
        >
          <Animated.View entering={FadeInDown.duration(400)}>
            <View className="flex-row justify-between items-start mb-2">
              <View className="flex-1 pr-2">
                <Text className="text-2xl font-bold text-white">
                  Merhaba{name ? `, ${name}` : ""}
                </Text>
                <View className="flex-row items-center gap-2 mt-2 flex-wrap">
                  <View className="bg-primary/30 px-3 py-1 rounded-full">
                    <Text className="text-primary font-semibold">{level}</Text>
                  </View>
                  <Text className="text-muted">Seri: {streak} gün</Text>
                </View>
              </View>
              <Pressable
                onPress={() => router.push("/settings")}
                className="bg-surface/80 px-3 py-2 rounded-ui border border-gray-700 active:opacity-85"
              >
                <Text className="text-white text-sm">Ayarlar</Text>
              </Pressable>
            </View>
            <Text className="text-muted">Bugün tekrar: {due} kelime</Text>
          </Animated.View>
        </LinearGradient>

        {suggestion ? (
          <Animated.View
            entering={FadeInDown.delay(80).duration(350)}
            className="bg-surface border border-primary/50 rounded-card p-4 mb-4"
          >
            <Text className="text-white text-sm">{suggestion}</Text>
          </Animated.View>
        ) : null}

        <AiGateBanner />

        <Animated.View entering={FadeInDown.delay(100).duration(350)}>
          <Text className="text-white text-lg font-bold mb-3">Ana menü</Text>
        </Animated.View>

        <MenuTile
          delay={120}
          title="Konu anlatımları"
          subtitle="Dilbilgisi ve kullanım özetleri"
          icon="library-outline"
          onPress={() => router.push("/(tabs)/topics" as Href)}
        />
        <MenuTile
          delay={160}
          title="Kelime kartı"
          subtitle="Türkçe anlam + örnek cümle, yapay zeka kontrolü"
          icon="albums-outline"
          onPress={() => router.push("/(tabs)/word-card")}
        />
        <MenuTile
          delay={200}
          title="Quiz & tekrar"
          subtitle="Çoktan seçmeli, boşluk, yazılı"
          icon="school-outline"
          onPress={() => router.push("/(tabs)/quiz")}
        />
        <MenuTile
          delay={240}
          title="Kelimeler"
          subtitle="Listele, ekle, içe aktar"
          icon="book-outline"
          onPress={() => router.push("/(tabs)/words")}
        />
        <MenuTile
          delay={280}
          title="Sohbet pratiği"
          subtitle="İngilizce konuş, düzeltme al"
          icon="chatbubbles-outline"
          onPress={() => router.push("/(tabs)/conversation")}
        />
        <MenuTile
          delay={320}
          title="Kaynaklarım"
          subtitle="Kelime sayısı ve içerik özeti"
          icon="folder-outline"
          onPress={() => router.push("/resources")}
        />

        <Animated.View entering={FadeInDown.delay(360).duration(350)}>
          <View className="bg-surface rounded-card p-4 mb-4 mt-2 border border-gray-800">
            <Text className="text-white font-semibold mb-2">Hızlı tekrar (SRS)</Text>
            <PrimaryButton
              title="Çoktan seçmeli başlat"
              onPress={() => router.push("/(tabs)/quiz/multiple-choice")}
            />
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(400).duration(350)}>
          <View className="bg-surface rounded-card p-4 mb-4 border border-gray-800">
            <Text className="text-white font-semibold mb-2">Özet</Text>
            <Text className="text-muted">Toplam kelime: {totalWords}</Text>
            <Text className="text-muted text-xs mt-2">
              {Object.entries(byLevel)
                .map(([k, v]) => `${k}: ${v}`)
                .join(" · ")}
            </Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(440).duration(350)}>
          <View className="mb-4">
            <Text className="text-white font-semibold mb-2">Son 7 gün doğruluk</Text>
            <View style={{ height: 200 }}>
              <LineChart
                data={chartData}
                height={180}
                spacing={36}
                color="#6C63FF"
                thickness={2}
                hideDataPoints={false}
                dataPointsColor="#6C63FF"
                yAxisTextStyle={{ color: "#9E9E9E" }}
                xAxisLabelTextStyle={{ color: "#9E9E9E", fontSize: 10 }}
                yAxisColor="#333"
                xAxisColor="#333"
                rulesColor="#333"
                noOfSections={4}
                maxValue={100}
              />
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(480).duration(350)}>
          <Pressable className="mb-4" onPress={() => router.push("/analytics")}>
            <Text className="text-primary">Detaylı analiz →</Text>
          </Pressable>
        </Animated.View>

        {totalWords === 0 ? (
          <Animated.View entering={FadeInDown.delay(520).duration(350)}>
            <View className="border border-dashed border-gray-600 rounded-card p-4 mb-4">
              <Text className="text-muted mb-3">
                İlk kelimelerini ekle veya yapay zeka ile başlangıç seti üret.
              </Text>
              <PrimaryButton
                title="Başlangıç kelimeleri üret (AI)"
                onPress={() => void onGenerateStarters()}
                loading={genLoading}
                disabled={!aiAvailable}
              />
            </View>
          </Animated.View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}
