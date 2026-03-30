import { Text, SectionList, Pressable, View } from "react-native";
import { router, type Href } from "expo-router";
import { Screen } from "../../../src/components/Screen";
import { getTopicSections } from "../../../src/content/topics";

export default function TopicsListScreen() {
  const sections = getTopicSections();

  return (
    <Screen>
      <Text className="text-muted mb-4">
        Konular 8 üniteye ayrıldı. İstersen metinleri kopyalayıp notlarına
        ekleyebilirsin.
      </Text>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderSectionHeader={({ section: { title } }) => (
          <Text className="text-primary font-bold text-sm mt-2 mb-2 uppercase tracking-wide">
            {title}
          </Text>
        )}
        renderItem={({ item }) => (
          <Pressable
            className="bg-surface rounded-card p-4 mb-3 border border-gray-800 active:opacity-90"
            onPress={() =>
              router.push(`/(tabs)/topics/${item.id}` as Href)
            }
          >
            <Text className="text-white text-lg font-semibold">{item.title}</Text>
            <Text className="text-primary text-sm mt-1">Oku →</Text>
          </Pressable>
        )}
        ListFooterComponent={<View className="h-4" />}
      />
    </Screen>
  );
}
