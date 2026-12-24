import { Colors } from "@/constants/theme";
import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import AppText from "./AppText";
import Icon from "./Icon";

type Props = {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  right?: ReactNode;
};

export default function Header({
  title,
  subtitle,
  showBack,
  onBack,
  right,
}: Props) {
  const router = useRouter();
  const canShowBack = showBack ?? router.canGoBack();
  const goBack = onBack ?? (() => router.back());

  return (
    <View className="flex-row items-center py-3">
      {canShowBack ? (
        <Pressable
          onPress={goBack}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          className="mr-3 h-10 w-10 items-center justify-center rounded-full border border-line bg-surface active:opacity-70"
        >
          <Icon name="arrow-left" size={22} color={Colors.text} />
        </Pressable>
      ) : null}

      <View className="flex-1">
        <AppText variant="h3" numberOfLines={1}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
      </View>

      {right ? <View className="ml-3">{right}</View> : null}
    </View>
  );
}