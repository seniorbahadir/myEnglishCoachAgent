import { Stack } from "expo-router";

export default function QuizStackLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: "#1A1A24" },
        headerTintColor: "#FFFFFF",
        contentStyle: { backgroundColor: "#0F0F14" },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
    </Stack>
  );
}
