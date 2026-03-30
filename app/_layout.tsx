import "react-native-gesture-handler";
import "../global.css";
import { Stack } from "expo-router";
import { useEffect } from "react";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { getDatabase } from "../src/db/schema";
import { seedBundledVocabularyIfNeeded } from "../src/db/seed";
import { useUserStore } from "../src/stores/user";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const hydrate = useUserStore((s) => s.hydrate);
  const hydrated = useUserStore((s) => s.hydrated);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        await getDatabase();
        await seedBundledVocabularyIfNeeded();
        await hydrate();
      } finally {
        if (!cancelled) {
          await SplashScreen.hideAsync();
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrate]);

  if (!hydrated) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: "#0F0F14" }}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "#0F0F14" },
        }}
      />
    </GestureHandlerRootView>
  );
}
