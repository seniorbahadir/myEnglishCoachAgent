import { useState } from "react";
import { Text, TextInput, View, Linking, Pressable } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../src/components/Screen";
import { PrimaryButton } from "../../src/components/PrimaryButton";
import { useUserStore } from "../../src/stores/user";

export default function OnboardingScreen() {
  const [name, setName] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const setApiKeyStore = useUserStore((s) => s.setApiKey);
  const setNameStore = useUserStore((s) => s.setName);
  const completeOnboarding = useUserStore((s) => s.completeOnboarding);

  const onContinue = async () => {
    setError(null);
    if (!name.trim()) {
      setError("Lütfen adını yaz.");
      return;
    }
    if (!apiKey.trim()) {
      setError("Lütfen Anthropic API anahtarını gir.");
      return;
    }
    setLoading(true);
    try {
      await setNameStore(name.trim());
      await setApiKeyStore(apiKey.trim());
      await completeOnboarding();
      router.push("/onboarding/placement-test");
    } catch {
      setError("Profil kaydedilemedi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen className="justify-center">
      <Text className="text-3xl font-bold text-white mb-2">LinguaMax</Text>
      <Text className="text-muted mb-8">
        API anahtarı bir kez kaydedilir; yerleştirme testini atlayabilirsin.
      </Text>
      <Text className="text-white mb-2">Adın</Text>
      <TextInput
        className="bg-surface text-white rounded-ui px-4 py-3 mb-4 border border-gray-700"
        placeholder="Name"
        placeholderTextColor="#9E9E9E"
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
      />
      <Text className="text-white mb-2">Anthropic API anahtarı</Text>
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
        <Text className="text-primary mb-6">Get an API key from Anthropic</Text>
      </Pressable>
      {error ? (
        <Text className="text-error mb-4">{error}</Text>
      ) : null}
      <PrimaryButton title="Devam" onPress={onContinue} loading={loading} />
    </Screen>
  );
}
