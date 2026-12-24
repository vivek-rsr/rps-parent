
import { AppText } from "@/components/ui";
import type { AttendanceDay } from "@/types/academics";
import { getDayStatus, type DayStatus } from "@/utils/attendance";
import { WEEKDAY_LABELS, buildMonthGrid, monthLabel } from "@/utils/calendar";
import { Pressable, View } from "react-native";

type CellTone = "default" | "primary" | "danger" | "warning";

const CELL_STYLES: Record<
  DayStatus,
  { bg: string; tone: CellTone; border?: string }
> = {
  present: {
    bg: "bg-primary-soft",
    tone: "primary",
  },
  absent: {
    bg: "bg-danger-soft",
    tone: "danger",
  },
  holiday: {
    bg: "bg-warning-soft",
    tone: "warning",
  },
  none: {
    bg: "",
    tone: "default",
  },
};

const STATUS_WORDS: Record<DayStatus, string> = {
  present: "present",
  absent: "absent",
  holiday: "holiday",
  none: "no class",
};

const LEGEND: { status: DayStatus; label: string; dot: string }[] = [
  { status: "present", label: "Present", dot: "bg-primary" },
  { status: "absent", label: "Absent", dot: "bg-danger" },
  { status: "holiday", label: "Holiday", dot: "bg-accent" },
];

function chunk<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];

  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size));
  }

  return rows;
}

type Props = {
  year: number;
  month: number;
  days: Record<string, AttendanceDay>;
  todayKey: string;
  onSelectDay: (key: string, day?: AttendanceDay) => void;
};

export default function MonthCalendar({
  year,
  month,
  days,
  todayKey,
  onSelectDay,
}: Props) {
  const weeks = chunk(buildMonthGrid(year, month), 7);

  return (
    <View>
      {/* WEEKDAYS */}
      <View className="mb-2 flex-row">
        {WEEKDAY_LABELS.map((label) => (
          <View key={label} className="flex-1 items-center py-2">
            <AppText
              variant="caption"
              tone="muted"
              className="font-semibold"
            >
              {label}
            </AppText>
          </View>
        ))}
      </View>

      {/* CALENDAR DAYS */}
      <View className="gap-1">
        {weeks.map((week, weekIndex) => (
          <View key={weekIndex} className="flex-row">
            {week.map((cell, cellIndex) => {
              if (!cell) {
                return (
                  <View
                    key={`empty-${weekIndex}-${cellIndex}`}
                    className="flex-1 items-center py-1.5"
                  />
                );
              }

              const day = days[cell.key];
              const status = getDayStatus(day);
              const style = CELL_STYLES[status];
              const isToday = cell.key === todayKey;

              return (
                <View
                  key={cell.key}
                  className="flex-1 items-center py-1.5"
                >
                  <Pressable
                    onPress={() => onSelectDay(cell.key, day)}
                    accessibilityRole="button"
                    accessibilityLabel={`${cell.day} ${monthLabel(year, month)}, ${STATUS_WORDS[status]}`}
                    className={`h-10 w-10 items-center justify-center rounded-2xl ${
                      style.bg
                    } ${
                      isToday
                        ? "border-2 border-primary"
                        : "border border-transparent"
                    }`}
                  >
                    <AppText
                      variant="body"
                      tone={style.tone}
                      className="font-bold"
                    >
                      {cell.day}
                    </AppText>

                    {status !== "none" && (
                      <View
                        className={`absolute bottom-1 h-1 w-1 rounded-full ${
                          status === "present"
                            ? "bg-primary"
                            : status === "absent"
                              ? "bg-danger"
                              : "bg-warning-dark"
                        }`}
                      />
                    )}
                  </Pressable>
                </View>
              );
            })}
          </View>
        ))}
      </View>

      {/* LEGEND */}
      <View className="mt-4 flex-row items-center justify-center gap-5 border-t border-line pt-3">
        {LEGEND.map((item) => (
          <View key={item.status} className="flex-row items-center">
            <View
              className={`mr-2 h-2.5 w-2.5 rounded-full ${item.dot}`}
            />
            <AppText variant="caption" tone="muted" className="font-medium">
              {item.label}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}
