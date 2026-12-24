import { AppText, Icon } from "@/components/ui";
import { Colors } from "@/constants/theme";
import { View } from "react-native";

type Props = { message?: string };

export default function SampleNotice({
  message = "This is sample homework. Real homework will appear once the school connects it.",
}: Props) {
  return (
    <View className="mb-4 flex-row items-center rounded-xl bg-warning-soft px-3 py-2.5">
      <Icon name="information-outline" size={18} color={Colors.warningDark} />
      <AppText variant="caption" className="ml-2 flex-1">
        {message}
      </AppText>
    </View>
  );
}