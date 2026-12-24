import { Colors } from "@/constants/theme";
import { View } from "react-native";
import AppText from "./AppText";
import Button from "./Button";
import Icon, { type IconName } from "./Icon";

type Props = {
  icon?: IconName;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: "primary" | "danger";
  fullScreen?: boolean;
};

export default function EmptyState({
  icon = "inbox-outline",
  title,
  message,
  actionLabel,
  onAction,
  tone = "primary",
  fullScreen = false,
}: Props) {
  const isDanger = tone === "danger";

  return (
    <View
      className={`items-center justify-center px-6 ${
        fullScreen ? "flex-1" : "py-10"
      }`}
    >
      <View
        className={`mb-4 h-20 w-20 items-center justify-center rounded-full ${
          isDanger ? "bg-danger-soft" : "bg-primary-soft"
        }`}
      >
        <Icon
          name={icon}
          size={36}
          color={isDanger ? Colors.danger : Colors.primary}
        />
      </View>

      <AppText variant="h3" className="text-center">
        {title}
      </AppText>

      {message ? (
        <AppText tone="muted" className="mt-1 text-center">
          {message}
        </AppText>
      ) : null}

      {actionLabel && onAction ? (
        <View className="mt-5 w-full max-w-xs">
          <Button title={actionLabel} variant="secondary" onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}