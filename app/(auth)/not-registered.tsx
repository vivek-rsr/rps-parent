import { EmptyState, Screen } from "@/components/ui";
import { resetToLogin } from "@/utils/navigation";
import { useRouter } from "expo-router";

export default function NotRegisteredScreen() {
  const router = useRouter();

  return (
    <Screen>
      <EmptyState
        fullScreen
        icon="account-search-outline"
        title="Number not registered"
        message="We could not find a student linked to this mobile number. Please contact your child's school to add or update the registered number."
        actionLabel="Try a different number"
        onAction={() => resetToLogin(router)}
      />
    </Screen>
  );
}