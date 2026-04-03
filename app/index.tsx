import { Redirect } from "expo-router";
import { useUserStore } from "../src/stores/user";

export default function Index() {
  const hydrated = useUserStore((s) => s.hydrated);
  const sessionUsername = useUserStore((s) => s.sessionUsername);
  const apiKeyStepComplete = useUserStore((s) => s.apiKeyStepComplete);

  if (!hydrated) {
    return null;
  }
  if (!sessionUsername) {
    return <Redirect href="/login" />;
  }
  if (!apiKeyStepComplete) {
    return <Redirect href="/onboarding/api-key" />;
  }
  return <Redirect href="/(tabs)" />;
}
