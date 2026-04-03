import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "../src/components/Screen";
import { PrimaryButton } from "../src/components/PrimaryButton";
import { useUserStore } from "../src/stores/user";

export default function LoginScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const login = useUserStore((s) => s.login);

  const onSubmit = async () => {
    setError(null);
    if (!username.trim() || !password) {
      setError("Kullanıcı adı ve şifre gerekli.");
      return;
    }
    setLoading(true);
    try {
      await login(username, password);
      router.replace("/onboarding/api-key");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Giriş başarısız.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen className="justify-center">
      <Text className="text-3xl font-bold text-white mb-2">LinguaMax</Text>
      <Text className="text-muted mb-8">Giriş yap</Text>
      <Text className="text-white mb-2">Kullanıcı adı</Text>
      <TextInput
        className="bg-surface text-white rounded-ui px-4 py-3 mb-4 border border-gray-700"
        placeholder="Kullanıcı adı"
        placeholderTextColor="#9E9E9E"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Text className="text-white mb-2">Şifre</Text>
      <TextInput
        className="bg-surface text-white rounded-ui px-4 py-3 mb-4 border border-gray-700"
        placeholder="Şifre"
        placeholderTextColor="#9E9E9E"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      {error ? <Text className="text-error mb-4">{error}</Text> : null}
      <PrimaryButton title="Giriş" onPress={() => void onSubmit()} loading={loading} />
    </Screen>
  );
}
