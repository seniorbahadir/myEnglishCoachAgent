import { Redirect } from "expo-router";
import { useUserStore } from "../src/stores/user";

export default function Index() {
  const onboardingComplete = useUserStore((s) => s.onboardingComplete);
  if (!onboardingComplete) {
    return <Redirect href="/onboarding" />;
  }
  return <Redirect href="/(tabs)" />;
}
