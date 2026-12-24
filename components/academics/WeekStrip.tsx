
import { AppText, Icon } from "@/components/ui";
import { Colors } from "@/constants/theme";
import {
  WEEKDAY_LABELS,
  addDays,
  toDateKey,
  weekRangeLabel,
} from "@/utils/calendar";
import { Pressable, View } from "react-native";

type Props = {
  weekStart: Date;
  selectedKey: string;
  todayKey: string;
  onSelect: (key: string) => void;
  onPrevWeek: () => void;
  onNextWeek: () => void;
};

export default function WeekStrip({
  weekStart,
  selectedKey,
  todayKey,
  onSelect,
  onPrevWeek,
  onNextWeek,
}: Props) {
  return (
    <View className="mb-4 rounded-3xl border border-line bg-white p-4">
      {/* WEEK HEADER */}
      <View className="mb-4 flex-row items-center justify-between">
        <Pressable
          onPress={onPrevWeek}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Previous week"
          className="h-9 w-9 items-center justify-center rounded-xl bg-background active:bg-primary-soft"
        >
          <Icon name="chevron-left" size={21} color={Colors.text} />
        </Pressable>

        <View className="items-center">
          <AppText variant="bodyBold" className="font-bold">
            {weekRangeLabel(weekStart)}
          </AppText>
          <View className="mt-1 h-1 w-8 rounded-full bg-accent" />
        </View>

        <Pressable
          onPress={onNextWeek}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Next week"
          className="h-9 w-9 items-center justify-center rounded-xl bg-background active:bg-primary-soft"
        >
          <Icon name="chevron-right" size={21} color={Colors.text} />
        </Pressable>
      </View>

      {/* WEEK DAYS */}
      <View className="flex-row">
        {WEEKDAY_LABELS.map((label, index) => {
          const date = addDays(weekStart, index);
          const key = toDateKey(date);
          const selected = key === selectedKey;
          const isToday = key === todayKey;

          return (
            <Pressable
              key={key}
              onPress={() => onSelect(key)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`${label} ${date.getDate()}`}
              className="flex-1 items-center py-1"
            >
              <AppText
                variant="caption"
                tone={selected ? "primary" : "muted"}
                className="font-semibold"
              >
                {label}
              </AppText>

              <View
                className={`mt-2 h-10 w-10 items-center justify-center rounded-2xl ${
                  selected
                    ? "bg-primary"
                    : isToday
                      ? "border-2 border-primary bg-primary-soft"
                      : "bg-background"
                }`}
              >
                <AppText
                  variant="bodyBold"
                  tone={selected ? "inverse" : "default"}
                  className="font-bold"
                >
                  {date.getDate()}
                </AppText>
              </View>

              {isToday && !selected ? (
                <View className="mt-1 h-1 w-1 rounded-full bg-primary" />
              ) : (
                <View className="mt-1 h-1 w-1" />
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
