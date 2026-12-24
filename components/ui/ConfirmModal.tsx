
import { View } from "react-native";
import AppModal from "./AppModal";
import AppText from "./AppText";
import Button from "./Button";
import Icon from "./Icon";
import { Colors } from "@/constants/theme";

type Props = {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <AppModal
      visible={visible}
      onClose={onCancel}
      dismissable={!loading}
    >
      <View className="items-center">
        {/* ICON */}
        <View
          className={`mb-5 h-16 w-16 items-center justify-center rounded-2xl ${
            destructive ? "bg-red-50" : "bg-primary-soft"
          }`}
        >
          <Icon
            name={destructive ? "alert-circle-outline" : "help-circle-outline"}
            size={32}
            color={destructive ? Colors.danger : Colors.primary}
          />
        </View>

        {/* TITLE */}
        <AppText
          variant="h3"
          className="text-center"
        >
          {title}
        </AppText>

        {/* MESSAGE */}
        {message ? (
          <AppText
            tone="muted"
            className="mt-2 px-2 text-center leading-6"
          >
            {message}
          </AppText>
        ) : null}
      </View>

      {/* ACTIONS */}
      <View className="mt-7 gap-3">
        <Button
          title={confirmLabel}
          variant={destructive ? "danger" : "primary"}
          onPress={onConfirm}
          loading={loading}
        />

        <Button
          title={cancelLabel}
          variant="ghost"
          onPress={onCancel}
          disabled={loading}
        />
      </View>
    </AppModal>
  );
}
