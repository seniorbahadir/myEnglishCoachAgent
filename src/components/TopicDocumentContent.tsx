import { Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const ACCENTS = ["#6C63FF", "#22D3EE", "#FBBF24", "#34D399", "#F472B6", "#A78BFA"];

function parseBoldParts(text: string): { text: string; bold?: boolean }[] {
  const parts: { text: string; bold?: boolean }[] = [];
  const re = /\*\*(.+?)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) {
      parts.push({ text: text.slice(last, m.index) });
    }
    parts.push({ text: m[1], bold: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) {
    parts.push({ text: text.slice(last) });
  }
  if (parts.length === 0) {
    parts.push({ text });
  }
  return parts;
}

function StyledLine({ children, className }: { children: string; className?: string }) {
  const parts = parseBoldParts(children);
  return (
    <Text className={className}>
      {parts.map((p, i) => (
        <Text
          key={i}
          className={className}
          style={p.bold ? { fontWeight: "700", color: "#E8E8F0" } : undefined}
        >
          {p.text}
        </Text>
      ))}
    </Text>
  );
}

type LineKind =
  | "empty"
  | "h4"
  | "grammar"
  | "callout"
  | "bullet"
  | "numbered"
  | "normal";

function classifyLine(t: string): LineKind {
  const s = t.trim();
  if (!s) return "empty";
  if (s.startsWith("#### ")) return "h4";
  if (/^GRAMMAR:/i.test(s)) return "grammar";
  if (
    s.length < 120 &&
    s.includes(":") &&
    /^(Örnekler|Önemli|Karşılaştırma|Kullanım|Not|Dialog|Rewrite|Advice|Banka Kelime|Düzensiz|Tetikleyici|Zaman zarfları|Olumlu|Olumsuz|Soru|Kısa cevap|Defining|Non-defining)/i.test(
      s
    )
  ) {
    return "callout";
  }
  if (s.startsWith("- ") || s.startsWith("• ")) return "bullet";
  if (/^\d+[\.\)]\s/.test(s)) return "numbered";
  return "normal";
}

export function TopicRichContent({ text, accent }: { text: string; accent: string }) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");

  return (
    <View>
      {lines.map((line, i) => {
        const t = line.trimEnd();
        const trimmed = t.trim();
        if (!trimmed) {
          return <View key={i} style={{ height: 8 }} />;
        }

        if (trimmed.startsWith("#### ")) {
          const title = trimmed.slice(5).trim();
          return (
            <View key={i} className="mb-2 mt-1">
              <View
                style={{
                  borderLeftWidth: 3,
                  borderLeftColor: accent,
                  paddingLeft: 10,
                  paddingVertical: 4,
                }}
              >
                <Text style={{ color: accent, fontWeight: "700", fontSize: 15 }}>
                  {title}
                </Text>
              </View>
            </View>
          );
        }

        const kind = classifyLine(trimmed);

        if (kind === "grammar") {
          return (
            <View
              key={i}
              className="mb-3 rounded-ui px-3 py-2"
              style={{
                backgroundColor: `${accent}22`,
                borderWidth: 1,
                borderColor: `${accent}44`,
              }}
            >
              <StyledLine className="text-white leading-6 text-[15px]">
                {trimmed}
              </StyledLine>
            </View>
          );
        }

        if (kind === "callout") {
          return (
            <View
              key={i}
              className="mb-2 rounded-ui px-3 py-2"
              style={{ backgroundColor: "rgba(255,255,255,0.06)" }}
            >
              <StyledLine className="text-[#C4C4D4] leading-6 text-sm font-semibold">
                {trimmed}
              </StyledLine>
            </View>
          );
        }

        if (kind === "bullet") {
          const body = trimmed.replace(/^[-•]\s+/, "");
          return (
            <View key={i} className="flex-row mb-1.5 pl-0">
              <Text style={{ color: accent, marginRight: 8, marginTop: 3 }}>●</Text>
              <View className="flex-1">
                <StyledLine className="text-white leading-6 text-[15px]">
                  {body}
                </StyledLine>
              </View>
            </View>
          );
        }

        if (kind === "numbered") {
          const m = trimmed.match(/^(\d+)[\.\)]\s*(.*)$/);
          const num = m?.[1] ?? "";
          const rest = m?.[2] ?? trimmed;
          return (
            <View key={i} className="flex-row mb-2 items-start">
              <View
                className="min-w-[22px] h-[22px] rounded-full items-center justify-center mr-2 mt-0.5"
                style={{ backgroundColor: `${accent}33` }}
              >
                <Text style={{ color: accent, fontSize: 11, fontWeight: "700" }}>
                  {num}
                </Text>
              </View>
              <View className="flex-1">
                <StyledLine className="text-white leading-6 text-[15px]">{rest}</StyledLine>
              </View>
            </View>
          );
        }

        return (
          <View key={i} className="mb-2">
            <StyledLine className="text-[#E6E6EF] leading-6 text-[15px]">
              {trimmed}
            </StyledLine>
          </View>
        );
      })}
    </View>
  );
}

export function TopicModuleCard({
  title,
  content,
  index,
}: {
  title: string;
  content: string;
  index: number;
}) {
  const accent = ACCENTS[index % ACCENTS.length];
  return (
    <LinearGradient
      colors={["#1F1F2A", "#15151C", "#12121a"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        borderRadius: 16,
        marginBottom: 14,
        padding: 14,
        borderWidth: 1,
        borderColor: "#2A2A3A",
        overflow: "hidden",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "flex-start", marginBottom: 10 }}>
        <View
          style={{
            width: 4,
            borderRadius: 2,
            backgroundColor: accent,
            marginRight: 10,
            minHeight: 22,
            marginTop: 4,
          }}
        />
        <Text
          style={{
            color: "#FFFFFF",
            fontWeight: "800",
            fontSize: 16,
            flex: 1,
            letterSpacing: 0.2,
          }}
        >
          {title}
        </Text>
      </View>
      <TopicRichContent text={content} accent={accent} />
    </LinearGradient>
  );
}

export function TopicQuestionsBlock({
  questions,
  accent = "#6C63FF",
}: {
  questions: string[];
  accent?: string;
}) {
  return (
    <LinearGradient
      colors={["#1A1528", "#14141c"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        borderRadius: 16,
        padding: 16,
        marginBottom: 24,
        marginTop: 4,
        borderWidth: 1,
        borderColor: `${accent}55`,
      }}
    >
      <View className="flex-row items-center mb-4">
        <View
          style={{
            width: 6,
            height: 6,
            borderRadius: 3,
            backgroundColor: accent,
            marginRight: 8,
          }}
        />
        <Text style={{ color: "#FFFFFF", fontSize: 18, fontWeight: "800" }}>
          Ünite soruları
        </Text>
      </View>
      {questions.map((q, idx) => (
        <View
          key={idx}
          className="mb-3 rounded-ui px-3 py-3"
          style={{
            backgroundColor: "rgba(15,15,20,0.85)",
            borderWidth: 1,
            borderColor: "#2F2F3D",
          }}
        >
          <View className="flex-row items-start">
            <LinearGradient
              colors={[`${accent}CC`, `${accent}66`]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                minWidth: 28,
                height: 28,
                borderRadius: 8,
                alignItems: "center",
                justifyContent: "center",
                marginRight: 10,
              }}
            >
              <Text style={{ color: "#fff", fontWeight: "800", fontSize: 13 }}>
                {idx + 1}
              </Text>
            </LinearGradient>
            <Text className="text-white leading-6 flex-1 text-[15px]">{q}</Text>
          </View>
        </View>
      ))}
    </LinearGradient>
  );
}

export { ACCENTS };
