import { useCallback, useState } from "react";
import {
  Text,
  FlatList,
  TextInput,
  Pressable,
  View,
  ActivityIndicator,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Screen } from "../../../src/components/Screen";
import { useWordsStore } from "../../../src/stores/words";
import type { WordRow } from "../../../src/types";

export default function WordsListScreen() {
  const { words, loading, search, setSearch, loadWords } = useWordsStore();
  const [localSearch, setLocalSearch] = useState("");

  useFocusEffect(
    useCallback(() => {
      void loadWords(localSearch || undefined);
    }, [loadWords, localSearch])
  );

  const onSearch = () => {
    setSearch(localSearch);
    void loadWords(localSearch || undefined);
  };

  const renderItem = ({ item }: { item: WordRow }) => (
    <Pressable
      className="bg-surface rounded-card p-4 mb-3 border border-gray-800"
      onPress={() => router.push(`/(tabs)/words/${item.id}`)}
    >
      <Text className="text-white text-lg font-semibold">{item.word}</Text>
      <Text className="text-muted" numberOfLines={1}>
        {item.translation_tr}
      </Text>
      <Text className="text-primary text-xs mt-1">{item.level}</Text>
    </Pressable>
  );

  return (
    <Screen>
      <View className="flex-row gap-2 mb-4">
        <TextInput
          className="flex-1 bg-surface text-white rounded-ui px-4 py-2 border border-gray-700"
          placeholder="Search…"
          placeholderTextColor="#9E9E9E"
          value={localSearch}
          onChangeText={setLocalSearch}
          onSubmitEditing={onSearch}
        />
        <Pressable
          className="bg-primary rounded-ui px-4 justify-center"
          onPress={onSearch}
        >
          <Text className="text-white font-semibold">Go</Text>
        </Pressable>
      </View>
      <View className="flex-row gap-2 mb-4">
        <Pressable
          className="flex-1 bg-surface border border-primary rounded-ui py-2"
          onPress={() => router.push("/(tabs)/words/add")}
        >
          <Text className="text-primary text-center font-semibold">Add word</Text>
        </Pressable>
        <Pressable
          className="flex-1 bg-surface border border-primary rounded-ui py-2"
          onPress={() => router.push("/(tabs)/words/import")}
        >
          <Text className="text-primary text-center font-semibold">Import</Text>
        </Pressable>
      </View>
      {loading ? (
        <ActivityIndicator color="#6C63FF" />
      ) : (
        <FlatList
          data={words}
          keyExtractor={(i) => String(i.id)}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text className="text-muted text-center mt-8">
              No words yet. Add words from the button above or generate from the
              Home quiz.
            </Text>
          }
        />
      )}
    </Screen>
  );
}
