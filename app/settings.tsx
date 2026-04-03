import { useState, useEffect } from "react";
import { Text, TextInput, View, ScrollView } from "react-native";
import { Stack, router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { Screen } from "../src/components/Screen";
import { PrimaryButton } from "../src/components/PrimaryButton";
import { SECURE_ANTHROPIC_KEY } from "../src/constants/secure";
import { useUserStore } from "../src/stores/user";

export default function SettingsScreen() {
  const setApiKeyStore = useUserStore((s) => s.setApiKey);
  const logout = useUserStore((s) => s.logout);
  const [key, setKey] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const k = await SecureStore.getItemAsync(SECURE_ANTHROPIC_KEY);
      setKey(k ?? "");
    })();
  }, []);

  const onSave = async () => {
    setError(null);
    if (!key.trim()) {
      setError("API anahtarı boş olamaz.");
      return;
    }
    try {
      await setApiKeyStore(key.trim());
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      setError("Kaydedilemedi.");
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: "Ayarlar",
          headerShown: true,
          headerStyle: { backgroundColor: "#1A1A24" },
          headerTintColor: "#FFFFFF",
        }}
      />
      <ScrollView className="flex-1 bg-background">
        <Screen>
          <Text className="text-white font-semibold mb-2">Anthropic API anahtarı</Text>
          <Text className="text-muted text-sm mb-4">
            Bir kez kaydedilir; cihazda güvenli depoda (SecureStore) saklanır. Buradan güncelleyebilirsin.
          </Text>
          <TextInput
            className="bg-surface text-white rounded-ui px-4 py-3 mb-4 border border-gray-700"
            placeholder="sk-ant-..."
            placeholderTextColor="#9E9E9E"
            value={key}
            onChangeText={setKey}
            autoCapitalize="none"
            secureTextEntry
          />
          {error ? <Text className="text-error mb-2">{error}</Text> : null}
          {saved ? (
            <Text className="text-success mb-4">Kaydedildi.</Text>
          ) : null}
          <PrimaryButton title="Kaydet" onPress={() => void onSave()} />
          <View className="h-6" />
          <PrimaryButton
            title="Çıkış yap"
            variant="outline"
            onPress={() => {
              void (async () => {
                await logout();
                router.replace("/login");
              })();
            }}
          />
        </Screen>
      </ScrollView>
    </>
  );
}
