
import { AppText, Icon, type IconName } from "@/components/ui";
import { Colors } from "@/constants/theme";
import { Pressable, View } from "react-native";

export type MenuItem = {
  icon: IconName;
  title: string;
  subtitle?: string;
  onPress: () => void;
  destructive?: boolean;
};

type Props = {
  items: MenuItem[];
  className?: string;
};

export default function MenuGroup({ items, className = "" }: Props) {
  return (
    <View
      className={`overflow-hidden rounded-2xl border border-line bg-surface ${className}`}
    >
      {items.map((item, index) => {
        const isDestructive = item.destructive;
        const useAccent = !isDestructive && index % 2 === 1;

        return (
          <Pressable
            key={item.title}
            onPress={item.onPress}
            accessibilityRole="button"
            accessibilityLabel={item.title}
            className={`flex-row items-center px-4 py-3.5 active:bg-background ${
              index < items.length - 1 ? "border-b border-line" : ""
            }`}
          >
            <View
              className={`mr-3 h-11 w-11 items-center justify-center rounded-2xl ${
                isDestructive
                  ? "bg-danger-soft"
                  : useAccent
                    ? "bg-accent-soft"
                    : "bg-primary-soft"
              }`}
            >
              <Icon
                name={item.icon}
                size={21}
                color={
                  isDestructive
                    ? Colors.danger
                    : useAccent
                      ? Colors.accent
                      : Colors.primaryDark
                }
              />
            </View>

            <View className="flex-1">
              <AppText
                variant="bodyBold"
                tone={isDestructive ? "danger" : "default"}
              >
                {item.title}
              </AppText>

              {item.subtitle ? (
                <AppText variant="caption" tone="muted" className="mt-0.5">
                  {item.subtitle}
                </AppText>
              ) : null}
            </View>

            {!isDestructive ? (
              <Icon name="chevron-right" size={22} color={Colors.silver} />
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}
