import { Text, View, Pressable } from "react-native";
import { router } from "expo-router";
import { useAiAvailable } from "../hooks/useAiAvailable";

export function AiGateBanner() {
  const ai = useAiAvailable();
  if (ai) return null;
  return (
    <View className="bg-amber-950/40 border border-amber-700/50 rounded-card p-3 mb-3">
      <Text className="text-amber-100 text-sm">
        Yapay zeka özellikleri için Ayarlar’dan Anthropic API anahtarı gir.
      </Text>
      <Pressable onPress={() => router.push("/settings")} className="mt-2">
        <Text className="text-primary font-semibold">Ayarlara git</Text>
      </Pressable>
    </View>
  );
}
