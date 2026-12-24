
import HomeworkCard from "@/components/homework/HomeworkCard";
import {
  AppText,
  Chip,
  EmptyState,
  ErrorState,
  Header,
  Input,
  Loader,
  Screen,
  useToast,
} from "@/components/ui";
import { Colors } from "@/constants/theme";
import { useApiData } from "@/hooks/use-api-data";
import { useOpenAttachment } from "@/hooks/use-open-attachment";
import { getHomework } from "@/services/HomeworkService";
import type { Homework, HomeworkStatus } from "@/types/homework";
import { toDateKey } from "@/utils/calendar";
import { CONFIG } from "@/utils/config";
import {
  countByStatus,
  filterHomework,
  getSubjects,
  sortHomework,
  type HomeworkFilter,
} from "@/utils/homework";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  View,
} from "react-native";

const fetchHomework = () => getHomework();

const TILES: {
  status: HomeworkStatus;
  tone: "warning" | "muted" | "primary";
  icon: string;
}[] = [
  { status: "Upcoming", tone: "warning", icon: "calendar-clock" },
  { status: "Past due", tone: "muted", icon: "calendar-alert" },
  { status: "No due date", tone: "primary", icon: "calendar-check" },
];

function SummaryTile({
  label,
  value,
  selected,
  onPress,
}: {
  label: string;
  value: number;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
      accessibilityState={{ selected }}
      className={`flex-1 rounded-2xl border p-3 ${
        selected
          ? "border-primary bg-primary-soft"
          : "border-line bg-surface"
      }`}
    >
      <View className="mb-2 flex-row items-center justify-between">
        <AppText variant="h2" tone="primary">
          {value}
        </AppText>

        <View className="h-8 w-8 items-center justify-center rounded-full bg-primary-soft">
          <AppText variant="caption" tone="primary">
            {label === "Upcoming" ? "↗" : label === "Past due" ? "!" : "✓"}
          </AppText>
        </View>
      </View>

      <AppText
        variant="caption"
        tone="muted"
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {label}
      </AppText>
    </Pressable>
  );
}

export default function HomeworkScreen() {
  const router = useRouter();
  const toast = useToast();
  const openAttachment = useOpenAttachment();

  const {
    data,
    loading,
    refreshing,
    error,
    refresh,
    retry,
  } = useApiData<Homework[]>(
    fetchHomework,
    "Could not load homework. Please try again."
  );

  const [status, setStatus] = useState<HomeworkFilter>("All");
  const [subject, setSubject] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const handleRefresh = async () => {
    const message = await refresh();
    if (message) toast.show(message, "error");
  };

  if (loading) {
    return (
      <Screen>
        <Header title="Homework" />
        <Loader message="Loading homework" />
      </Screen>
    );
  }

  if (error && !data) {
    return (
      <Screen>
        <Header title="Homework" />
        <ErrorState fullScreen message={error} onRetry={retry} />
      </Screen>
    );
  }

  const todayKey = toDateKey(new Date());
  const list = data ?? [];
  const counts = countByStatus(list, todayKey);
  const subjects = getSubjects(list);

  const visible = sortHomework(
    filterHomework(list, status, query, subject, todayKey),
    todayKey
  );

  const filtering =
    status !== "All" || subject !== null || query.trim() !== "";

  const toggleStatus = (next: HomeworkStatus) => {
    setStatus((current) => (current === next ? "All" : next));
  };

  const header = (
    <View>
      {/* Animated welcome card */}
      <View className="mb-5 overflow-hidden rounded-3xl bg-primary-soft">
        <View className="flex-row items-center px-4 py-3">
          <View className="flex-1 pr-1">
            <View className="mb-2 self-start rounded-full bg-surface px-3 py-1">
              <AppText variant="caption" tone="primary" className="font-bold">
                YOUR LEARNING SPACE
              </AppText>
            </View>

            <AppText variant="h2" className="mb-1">
              Let's get things done!
            </AppText>

            <AppText variant="caption" tone="muted">
              Stay organized, keep learning and complete your assignments.
            </AppText>

            <View className="mt-3 self-start rounded-full bg-primary px-3 py-2">
              <AppText variant="caption" className="font-bold text-white">
                {list.length} assignments
              </AppText>
            </View>
          </View>

          <Image
            source={require("../assets/images/1.png")}
            style={{ width: 138, height: 145 }}
            contentFit="contain"
            autoplay
          />
        </View>
      </View>

      {/* Assignment overview */}
      <View className="mb-3 flex-row items-center justify-between">
        <AppText variant="bodyBold">Assignment overview</AppText>

        <Pressable
          onPress={() => {
            setStatus("All");
            setSubject(null);
            setQuery("");
          }}
        >
          <AppText variant="caption" tone="primary" className="font-semibold">
            View all
          </AppText>
        </Pressable>
      </View>

      <View className="mb-5 flex-row gap-2">
        {TILES.map((tile) => (
          <SummaryTile
            key={tile.status}
            label={tile.status}
            value={counts[tile.status]}
            selected={status === tile.status}
            onPress={() => toggleStatus(tile.status)}
          />
        ))}
      </View>

      {/* Search */}
      <AppText variant="bodyBold" className="mb-3">
        Your assignments
      </AppText>

      <Input
        leftIcon="magnify"
        placeholder="Search homework, subject or teacher"
        value={query}
        onChangeText={setQuery}
        returnKeyType="search"
        containerClassName="mb-3"
      />

      {/* Subject filters */}
      {subjects.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0, marginBottom: 16 }}
          contentContainerStyle={{ gap: 8 }}
        >
          <Chip
            label="All subjects"
            selected={subject === null}
            onPress={() => setSubject(null)}
          />

          {subjects.map((name) => (
            <Chip
              key={name}
              label={name}
              selected={subject === name}
              onPress={() => setSubject(name)}
            />
          ))}
        </ScrollView>
      ) : null}
    </View>
  );

  return (
    <Screen>
      <Header
        title="Homework"
        subtitle={`${list.length} assignments`}
      />

      <FlatList
        data={visible}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <HomeworkCard
            homework={item}
            todayKey={todayKey}
            showPreview={CONFIG.HOMEWORK_CARD_PREVIEWS}
            onPress={(homework) =>
              router.push({
                pathname: "/homework-detail",
                params: { id: String(homework.id) },
              })
            }
            onOpenAttachment={openAttachment}
          />
        )}
        initialNumToRender={3}
        maxToRenderPerBatch={3}
        windowSize={5}
        ListHeaderComponent={header}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: 24,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
        ListEmptyComponent={
          filtering ? (
            <EmptyState
              icon="filter-off-outline"
              title="No homework found"
              message="Try a different filter or search."
              actionLabel="Clear filters"
              onAction={() => {
                setStatus("All");
                setSubject(null);
                setQuery("");
              }}
            />
          ) : (
            <EmptyState
              icon="notebook-edit-outline"
              title="No homework yet"
              message="Homework given by teachers will appear here."
            />
          )
        }
      />
    </Screen>
  );
}
