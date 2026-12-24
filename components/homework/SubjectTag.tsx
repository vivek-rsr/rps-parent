import { Icon } from "@/components/ui";
import { getSubjectColors } from "@/constants/subject-colors";
import { Text, View } from "react-native";

export default function SubjectTag({ subject }: { subject: string }) {
  const colors = getSubjectColors(subject);

  return (
    <View
      style={{ backgroundColor: colors.bg }}
      className="flex-row items-center self-start rounded-full px-3 py-1"
    >
      <Icon name="book-open-variant" size={14} color={colors.fg} />
      <Text
        maxFontSizeMultiplier={1.4}
        style={{ color: colors.fg, fontSize: 12, fontWeight: "700", marginLeft: 6 }}
      >
        {subject}
      </Text>
    </View>
  );
}