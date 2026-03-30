import { useCallback, useState } from "react";
import {
  Text,
  FlatList,
  TextInput,
  View,
  Pressable,
  Modal,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { Screen } from "../../src/components/Screen";
import { PrimaryButton } from "../../src/components/PrimaryButton";
import {
  listNotes,
  deleteNote,
  insertNote,
} from "../../src/db/notes";
import type { MemoryNoteCategory, MemoryNoteRow } from "../../src/types";

const cats: MemoryNoteCategory[] = [
  "grammar",
  "vocabulary",
  "idiom",
  "other",
];

export default function NotesScreen() {
  const [items, setItems] = useState<MemoryNoteRow[]>([]);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<MemoryNoteCategory>("other");

  const load = useCallback(async () => {
    setItems(await listNotes(search || undefined));
  }, [search]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load])
  );

  const onAdd = async () => {
    if (!content.trim()) return;
    await insertNote({ content: content.trim(), category });
    setContent("");
    setModal(false);
    void load();
  };

  const onDelete = async (id: number) => {
    await deleteNote(id);
    void load();
  };

  return (
    <Screen>
      <View className="flex-row gap-2 mb-4">
        <TextInput
          className="flex-1 bg-surface text-white rounded-ui px-4 py-2 border border-gray-700"
          placeholder="Search notes…"
          placeholderTextColor="#9E9E9E"
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={() => void load()}
        />
        <Pressable
          className="bg-primary rounded-ui px-4 justify-center"
          onPress={() => void load()}
        >
          <Text className="text-white">Go</Text>
        </Pressable>
      </View>
      <PrimaryButton title="New note" onPress={() => setModal(true)} />
      <FlatList
        className="mt-4"
        data={items}
        keyExtractor={(i) => String(i.id)}
        renderItem={({ item }) => (
          <View className="bg-surface rounded-ui p-3 mb-2 border border-gray-800">
            <Text className="text-primary text-xs mb-1">{item.category}</Text>
            <Text className="text-white mb-2">{item.content}</Text>
            <Pressable onPress={() => void onDelete(item.id)}>
              <Text className="text-error text-sm">Delete</Text>
            </Pressable>
          </View>
        )}
        ListEmptyComponent={
          <Text className="text-muted text-center mt-8">No notes yet.</Text>
        }
      />
      <Modal visible={modal} transparent animationType="slide">
        <View className="flex-1 bg-black/80 justify-center px-4">
          <View className="bg-surface rounded-card p-4 border border-gray-700">
            <Text className="text-white font-semibold mb-2">Category</Text>
            <View className="flex-row flex-wrap gap-2 mb-4">
              {cats.map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setCategory(c)}
                  className={`px-3 py-1 rounded-full border ${
                    category === c ? "border-primary bg-primary/20" : "border-gray-600"
                  }`}
                >
                  <Text className="text-white text-sm">{c}</Text>
                </Pressable>
              ))}
            </View>
            <TextInput
              className="bg-background text-white rounded-ui px-3 py-2 border border-gray-700 min-h-[100px] mb-4"
              placeholder="What do you want to remember?"
              placeholderTextColor="#9E9E9E"
              value={content}
              onChangeText={setContent}
              multiline
            />
            <PrimaryButton title="Save" onPress={() => void onAdd()} />
            <Pressable className="mt-2" onPress={() => setModal(false)}>
              <Text className="text-muted text-center">Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
