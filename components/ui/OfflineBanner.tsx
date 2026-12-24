import { useNetworkStatus } from "@/hooks/use-network-status";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppText from "./AppText";
import Icon from "./Icon";

export default function OfflineBanner() {
  const { isOffline } = useNetworkStatus();
  const insets = useSafeAreaInsets();

  if (!isOffline) return null;

  return (
    <View
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      style={{
        position: "absolute",
        left: 16,
        right: 16,
        bottom: insets.bottom + 12,
      }}
    >
      <View className="flex-row items-center rounded-xl bg-ink px-4 py-3">
        <Icon name="wifi-off" size={20} color="#FFFFFF" />
        <AppText variant="caption" tone="inverse" className="ml-3 flex-1">
          You are offline. Some information may be out of date.
        </AppText>
      </View>
    </View>
  );
}