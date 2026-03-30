import {
  Pressable,
  Text,
  ActivityIndicator,
  type PressableProps,
} from "react-native";

interface Props extends PressableProps {
  title: string;
  loading?: boolean;
  variant?: "primary" | "outline";
}

export function PrimaryButton({
  title,
  loading,
  variant = "primary",
  disabled,
  ...rest
}: Props) {
  const base = "rounded-ui py-3 px-4 items-center justify-center";
  const styles =
    variant === "primary"
      ? "bg-primary active:opacity-90"
      : "border border-primary bg-transparent";
  const textColor = variant === "primary" ? "text-white" : "text-primary";
  return (
    <Pressable
      className={`${base} ${styles} ${disabled ? "opacity-50" : ""}`}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text className={`font-semibold ${textColor}`}>{title}</Text>
      )}
    </Pressable>
  );
}
