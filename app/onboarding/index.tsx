import { Redirect } from "expo-router";

/** Eski rota: artık giriş + API anahtarı akışı kullanılıyor. */
export default function OnboardingLegacyRedirect() {
  return <Redirect href="/login" />;
}
