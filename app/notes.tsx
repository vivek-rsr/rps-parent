import {
  AppText,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Header,
  Icon,
  Loader,
  Screen,
  useToast,
} from "@/components/ui";
import { Colors } from "@/constants/theme";
import { useApiData } from "@/hooks/use-api-data";
import { useOpenLink } from "@/hooks/use-open-link";
import ApiService from "@/services/ApiService";
import { isHttpUrl } from "@/utils/url";
import { View } from "react-native";

const fetchNotes = () =>
  ApiService.getNotes().then((response) => response.data?.drive_link ?? null);

export default function NotesScreen() {
  const toast = useToast();
  const { openExternal } = useOpenLink();
  const { data: link, loading, refreshing, error, refresh, retry } =
    useApiData<string | null>(
      fetchNotes,
      "Could not load notes. Please try again."
    );

  const handleRefresh = async () => {
    const message = await refresh();
    if (message) toast.show(message, "error");
  };

  if (loading) {
    return (
      <Screen>
        <Header title="Notes" />
        <Loader message="Loading notes" />
      </Screen>
    );
  }

  if (error && link === null) {
    return (
      <Screen>
        <Header title="Notes" />
        <ErrorState fullScreen message={error} onRetry={retry} />
      </Screen>
    );
  }

  return (
    <Screen scroll refreshing={refreshing} onRefresh={handleRefresh}>
      <Header title="Notes" />

      {isHttpUrl(link) ? (
        <Card>
          <View className="items-center py-4">
            <View className="mb-4 h-20 w-20 items-center justify-center rounded-full bg-primary-soft">
              <Icon name="folder-open-outline" size={40} color={Colors.primaryDark} />
            </View>
            <AppText variant="h3" className="text-center">
              Class notes
            </AppText>
            <AppText tone="muted" className="mb-5 mt-1 text-center">
              Notes shared by the school for your child's class are kept in a
              shared folder.
            </AppText>
            <Button
              title="Open notes"
              icon="open-in-new"
              onPress={() => openExternal(link)}
            />
            <AppText variant="caption" tone="muted" className="mt-3 text-center">
              Opens in Google Drive or your browser
            </AppText>
          </View>
        </Card>
      ) : (
        <EmptyState
          icon="file-alert-outline"
          title="Notes are not available yet"
          message="The school has not shared notes for your child's class yet."
        />
      )}
    </Screen>
  );
}