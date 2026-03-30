import { Stack } from "expo-router";

export default function WordsTabStack() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: "#1A1A24" },
        headerTintColor: "#FFFFFF",
        contentStyle: { backgroundColor: "#0F0F14" },
      }}
    />
  );
}
