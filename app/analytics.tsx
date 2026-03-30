import { useCallback, useState } from "react";
import { Text, View, ScrollView, Pressable } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { BarChart } from "react-native-gifted-charts";
import { Screen } from "../src/components/Screen";
import { countWordsByLevel } from "../src/db/words";
import { getRolling7DayAccuracy } from "../src/db/attempts";

export default function AnalyticsScreen() {
  const [byLevel, setByLevel] = useState<Record<string, number>>({});
  const [acc, setAcc] = useState({ correct: 0, total: 0 });

  useFocusEffect(
    useCallback(() => {
      void (async () => {
        setByLevel(await countWordsByLevel());
        setAcc(await getRolling7DayAccuracy());
      })();
    }, [])
  );

  const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const barData = levels.map((l) => ({
    value: byLevel[l] ?? 0,
    label: l,
    frontColor: "#6C63FF",
  }));

  const pct =
    acc.total === 0 ? 0 : Math.round((acc.correct / acc.total) * 1000) / 10;

  return (
    <ScrollView className="flex-1 bg-background">
      <Screen>
        <Pressable onPress={() => router.back()} className="mb-4">
          <Text className="text-primary">← Back</Text>
        </Pressable>
        <Text className="text-2xl font-bold text-white mb-6">Analytics</Text>
        <View className="bg-surface rounded-card p-4 mb-6 border border-gray-800">
          <Text className="text-white font-semibold mb-2">Rolling 7-day accuracy</Text>
          <Text className="text-muted">
            {acc.correct}/{acc.total} correct ({pct}%)
          </Text>
        </View>
        <Text className="text-white font-semibold mb-2">Words by level</Text>
        <View style={{ height: 220 }}>
          <BarChart
            data={barData}
            barWidth={28}
            spacing={16}
            roundedTop
            roundedBottom
            hideRules
            xAxisThickness={0}
            yAxisThickness={0}
            yAxisTextStyle={{ color: "#9E9E9E" }}
            xAxisLabelTextStyle={{ color: "#9E9E9E", fontSize: 10 }}
            noOfSections={4}
          />
        </View>
      </Screen>
    </ScrollView>
  );
}
