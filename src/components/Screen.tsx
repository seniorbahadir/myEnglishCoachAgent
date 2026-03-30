import { View, type ViewProps } from "react-native";
import {
  SafeAreaView,
  type Edge,
} from "react-native-safe-area-context";

export function Screen({
  children,
  className,
  edges = ["top", "left", "right"],
  ...rest
}: ViewProps & { className?: string; edges?: Edge[] }) {
  return (
    <SafeAreaView className="flex-1 bg-background" edges={edges}>
      <View className={`flex-1 px-4 ${className ?? ""}`} {...rest}>
        {children}
      </View>
    </SafeAreaView>
  );
}
