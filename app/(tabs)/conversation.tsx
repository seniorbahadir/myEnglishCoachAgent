import { useState } from "react";
import {
  Text,
  View,
  TextInput,
  FlatList,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Screen } from "../../src/components/Screen";
import { PrimaryButton } from "../../src/components/PrimaryButton";
import { callClaude, analyzeConversationSession } from "../../src/services/claude";
import { listWords } from "../../src/db/words";
import { listErrorPatterns } from "../../src/db/patterns";
import { getNotesForPrompt } from "../../src/db/notes";
import { saveConversationSession } from "../../src/db/sessions";
import { upsertErrorPatterns } from "../../src/db/patterns";
import { useUserStore } from "../../src/stores/user";
import { AiGateBanner } from "../../src/components/AiGateBanner";
import type { ChatMessage } from "../../src/types";

function lastN<T>(arr: T[], n: number): T[] {
  return arr.slice(-n);
}

export default function ConversationScreen() {
  const apiKey = useUserStore((s) => s.apiKey);
  const level = useUserStore((s) => s.level);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionStart] = useState(() => new Date().toISOString());

  const send = async () => {
    if (!apiKey) {
      setError("Yapay zeka için Ayarlar’dan API anahtarı gir.");
      return;
    }
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setError(null);
    const userMsg: ChatMessage = { role: "user", content: text };
    const nextMsgs = [...messages, userMsg];
    setMessages(nextMsgs);
    setLoading(true);
    try {
      const words = await listWords();
      const wordList = words
        .slice(0, 45)
        .map((w) => w.word)
        .join(", ");
      const patterns = await listErrorPatterns();
      const ep = patterns
        .slice(0, 15)
        .map((p) => `${p.pattern_type}: ${p.description ?? ""}`)
        .join("; ");
      const notes = await getNotesForPrompt(20);
      const mem = notes.map((n) => n.content).join("\n---\n");

      const system = `You are an English tutor for a Turkish speaker currently at ${level} level.
Goals:
1. Have natural conversation on any topic
2. When you detect grammar/vocabulary errors, add [CORRECTION: correct version] immediately after the problematic fragment
3. Use vocabulary from this word bank naturally when relevant: ${wordList || "(empty — encourage adding words)"}
4. Keep language slightly above the user's comfort level to push growth
5. Be encouraging but honest

User's known error patterns: ${ep || "none yet"}
Memory notes the user saved:
${mem || "none"}`;

      const apiMessages = lastN(nextMsgs, 20).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const reply = await callClaude({
        apiKey,
        system,
        messages: apiMessages,
        max_tokens: 1024,
      });

      const assistantMsg: ChatMessage = {
        role: "assistant",
        content: reply,
      };
      setMessages([...nextMsgs, assistantMsg]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chat failed.");
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  const endSession = async () => {
    if (!apiKey || messages.length === 0) return;
    setLoading(true);
    try {
      const transcript = messages.map((m) => `${m.role}: ${m.content}`).join("\n");
      const analysis = await analyzeConversationSession(apiKey, transcript);
      await upsertErrorPatterns(analysis.patterns);
      await saveConversationSession({
        messages,
        error_summary: analysis.summary,
        started_at: sessionStart,
        ended_at: new Date().toISOString(),
      });
      setMessages([
        ...messages,
        {
          role: "assistant",
          content: `Session summary:\n${analysis.summary}`,
        },
      ]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not end session.");
    } finally {
      setLoading(false);
    }
  };

  const renderMsg = ({ item }: { item: ChatMessage }) => {
    const isUser = item.role === "user";
    return (
      <View
        className={`mb-3 max-w-[90%] rounded-ui p-3 ${
          isUser ? "bg-primary/40 self-end" : "bg-surface self-start border border-gray-700"
        }`}
      >
        <Text className="text-white">{item.content}</Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={80}
    >
      <Screen className="flex-1">
        <Text className="text-white text-lg font-bold mb-2">Conversation</Text>
        <Text className="text-muted text-xs mb-2">
          Online only. Tutor uses your word bank and notes.
        </Text>
        <AiGateBanner />
        {error ? <Text className="text-error mb-2">{error}</Text> : null}
        <FlatList
          data={messages}
          keyExtractor={(_, i) => String(i)}
          renderItem={renderMsg}
          className="flex-1 mb-2"
        />
        <View className="flex-row gap-2 items-end">
          <TextInput
            className="flex-1 bg-surface text-white rounded-ui px-3 py-2 border border-gray-700 max-h-24"
            placeholder="Message…"
            placeholderTextColor="#9E9E9E"
            value={input}
            onChangeText={setInput}
            multiline
            editable={!loading && !!apiKey}
          />
          <Pressable
            className="bg-primary rounded-ui px-4 py-3"
            onPress={() => void send()}
            disabled={loading || !apiKey}
          >
            <Text className="text-white font-semibold">Send</Text>
          </Pressable>
        </View>
        <View className="mt-2">
          <PrimaryButton
            title="End session & analyze"
            onPress={() => void endSession()}
            loading={loading}
            variant="outline"
            disabled={!apiKey}
          />
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}
