import {
  AppText,
  Button,
  Card,
  Header,
  Icon,
  Screen,
  type IconName,
} from "@/components/ui";
import { CONTACT } from "@/constants/contact";
import { Colors } from "@/constants/theme";
import { useOpenLink } from "@/hooks/use-open-link";
import { useRouter } from "expo-router";
import { View } from "react-native";

type ContactRow = {
  icon: IconName;
  label: string;
  value: string;
  onPress?: () => void;
};

export default function HelpSupportScreen() {
  const router = useRouter();
  const { openWeb, openExternal } = useOpenLink();

  const rows: ContactRow[] = [
    {
      icon: "email-outline",
      label: "Email",
      value: CONTACT.email,
      onPress: () => openExternal(`mailto:${CONTACT.email}`),
    },
    {
      icon: "phone-outline",
      label: "Phone",
      value: CONTACT.phoneDisplay,
      onPress: () => openExternal(`tel:${CONTACT.phone}`),
    },
    {
      icon: "web",
      label: "Website",
      value: CONTACT.website,
      onPress: () => openWeb(CONTACT.website),
    },
    {
      icon: "map-marker-outline",
      label: "Address",
      value: CONTACT.address,
    },
  ];

  return (
    <Screen scroll>
      <Header title="Help & Support" />

      <AppText tone="muted" className="mb-4">
        Questions about attendance, fees or your child's account? Contact the
        school.
      </AppText>

      <View className="gap-3">
        {rows.map((row) => (
          <Card
            key={row.label}
            onPress={row.onPress}
            accessibilityLabel={`${row.label}: ${row.value}`}
          >
            <View className="flex-row items-center">
              <View className="mr-3 h-10 w-10 items-center justify-center rounded-full bg-primary-soft">
                <Icon name={row.icon} size={20} color={Colors.primaryDark} />
              </View>
              <View className="flex-1">
                <AppText variant="caption" tone="muted">
                  {row.label}
                </AppText>
                <AppText
                  variant="bodyBold"
                  tone={row.onPress ? "primary" : "default"}
                >
                  {row.value}
                </AppText>
              </View>
            </View>
          </Card>
        ))}
      </View>

      <Button
        title="Watch the app tour again"
        variant="secondary"
        icon="play-circle-outline"
        className="mt-6"
        onPress={() =>
          router.push({ pathname: "/welcome", params: { replay: "true" } })
        }
      />
    </Screen>
  );
}