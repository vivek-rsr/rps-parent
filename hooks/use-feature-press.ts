import { useToast } from "@/components/ui";
import { FEATURES, type FeatureKey } from "@/constants/features";
import { useRouter } from "expo-router";
import { useCallback } from "react";

// Opens a feature's screen, or says it is coming soon if it is not built yet.
export function useFeaturePress() {
  const router = useRouter();
  const toast = useToast();

  return useCallback(
    (key: FeatureKey) => {
      const feature = FEATURES[key];
      if (feature.route) {
        router.push(feature.route);
      } else {
        toast.show(`${feature.label} is coming soon`, "info");
      }
    },
    [router, toast]
  );
}