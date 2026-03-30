import { Text, View, ScrollView, Pressable } from "react-native";
import { router, Stack, type Href } from "expo-router";
import { Screen } from "../src/components/Screen";
import { TOPICS } from "../src/content/topics";
import { countWords } from "../src/db/words";
import { useState, useEffect } from "react";

export default function ResourcesScreen() {
  const [n, setN] = useState(0);

  useEffect(() => {
    void countWords().then(setN);
  }, []);

  return (
    <>
      <Stack.Screen
        options={{
          title: "Kaynaklarım",
          headerShown: true,
          headerStyle: { backgroundColor: "#1A1A24" },
          headerTintColor: "#FFFFFF",
        }}
      />
      <ScrollView
        className="flex-1 bg-background"
        style={{ backgroundColor: "#0F0F14" }}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <Screen>
          <Text className="text-muted mb-4">
            Kelimeler ve ilerlemen bu uygulamanın veritabanında (telefonda) tutulur. Claude web arayüzündeki
            “proje kaynakları” bu uygulamaya otomatik bağlanmaz; aynı metinleri buraya kopyalayıp not veya
            konu içeriği olarak ekleyebilirsin.
          </Text>

          <View className="bg-surface rounded-card p-4 mb-4 border border-gray-800">
            <Text className="text-white font-semibold mb-2">Kelime bankası</Text>
            <Text className="text-muted mb-3">Toplam {n} kelime</Text>
            <Pressable onPress={() => router.push("/(tabs)/words")}>
              <Text className="text-primary">Kelimeleri yönet →</Text>
            </Pressable>
          </View>

          <View className="bg-surface rounded-card p-4 mb-4 border border-gray-800">
            <Text className="text-white font-semibold mb-2">Konu anlatımları</Text>
            <Text className="text-muted mb-3">{TOPICS.length} konu (uygulama içi)</Text>
            <Pressable onPress={() => router.push("/(tabs)/topics" as Href)}>
              <Text className="text-primary">Konulara git →</Text>
            </Pressable>
          </View>

          <View className="bg-surface rounded-card p-4 border border-gray-800">
            <Text className="text-white font-semibold mb-2">Notlar</Text>
            <Pressable onPress={() => router.push("/(tabs)/notes")}>
              <Text className="text-primary">Notlar sekmesi →</Text>
            </Pressable>
          </View>
        </Screen>
      </ScrollView>
    </>
  );
}
