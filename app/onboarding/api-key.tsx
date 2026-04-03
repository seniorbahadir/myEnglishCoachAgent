import { useState } from "react";
import { Text, TextInput, View, Linking, Pressable } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../src/components/Screen";
import { PrimaryButton } from "../../src/components/PrimaryButton";
import { useUserStore } from "../../src/stores/user";

export default function ApiKeyOnboardingScreen() {
  const [apiKey, setApiKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [skipping, setSkipping] = useState(false);
  const setApiKeyStore = useUserStore((s) => s.setApiKey);
  const completeApiKeyStep = useUserStore((s) => s.completeApiKeyStep);

  const finishToTabs = async () => {
    await completeApiKeyStep();
    router.replace("/(tabs)");
  };

  const onSave = async () => {
    setError(null);
    const trimmed = apiKey.trim();
    if (!trimmed) {
      setError("Anahtar boş olamaz. Atlamak için «Atla» kullan.");
      return;
    }
    setSaving(true);
    try {
      await setApiKeyStore(trimmed);
      await finishToTabs();
    } catch {
      setError("Kaydedilemedi.");
    } finally {
      setSaving(false);
    }
  };

  const onSkip = async () => {
    setSkipping(true);
    try {
      await finishToTabs();
    } finally {
      setSkipping(false);
    }
  };

  return (
    <Screen className="justify-center">
      <Text className="text-2xl font-bold text-white mb-2">Anthropic API anahtarı</Text>
      <Text className="text-muted mb-6">
        Yapay zeka özellikleri için gerekli. İstersen sonra Ayarlar’dan ekleyebilirsin.
      </Text>
      <Text className="text-white mb-2">API anahtarı (isteğe bağlı)</Text>
      <TextInput
        className="bg-surface text-white rounded-ui px-4 py-3 mb-2 border border-gray-700"
        placeholder="sk-ant-..."
        placeholderTextColor="#9E9E9E"
        value={apiKey}
        onChangeText={setApiKey}
        autoCapitalize="none"
        secureTextEntry
      />
      <Pressable
        onPress={() =>
          Linking.openURL("https://console.anthropic.com/settings/keys")
        }
      >
        <Text className="text-primary mb-6">Anthropic’ten anahtar al</Text>
      </Pressable>
      {error ? <Text className="text-error mb-4">{error}</Text> : null}
      <PrimaryButton
        title="Kaydet ve devam"
        onPress={() => void onSave()}
        loading={saving}
        disabled={skipping}
      />
      <View className="h-3" />
      <PrimaryButton
        title="Atla"
        onPress={() => void onSkip()}
        loading={skipping}
        disabled={saving}
        variant="outline"
      />
    </Screen>
  );
}
