import { AppText, Button } from "@/components/ui";
import { Colors } from "@/constants/theme";
import type { AnswerMap, McqQuestion } from "@/types/mcq";
import { Pressable, Text, View } from "react-native";

type Props = {
  questions: McqQuestion[];
  answers: AnswerMap;
  marked: number[];
  current: number;
  onSelect: (index: number) => void;
  onClose: () => void;
};

const LEGEND = [
  { label: "Answered", color: Colors.primary },
  { label: "Marked", color: Colors.accent },
  { label: "Not answered", color: Colors.border },
];

export default function QuestionPalette({
  questions,
  answers,
  marked,
  current,
  onSelect,
  onClose,
}: Props) {
  return (
    <View>
      <AppText variant="h3" className="mb-3">
        Questions
      </AppText>

      <View className="-mx-1 flex-row flex-wrap">
        {questions.map((question, index) => {
          const isMarked = marked.includes(question.id);
          const isAnswered = !!answers[question.id];
          const background = isMarked
            ? Colors.accent
            : isAnswered
            ? Colors.primary
            : Colors.border;
          const textColor = isMarked ? Colors.text : isAnswered ? "#FFFFFF" : Colors.text;

          return (
            <View key={question.id} className="w-1/5 items-center p-1">
              <Pressable
                onPress={() => onSelect(index)}
                accessibilityRole="button"
                accessibilityLabel={`Question ${index + 1}${isAnswered ? ", answered" : ""}${
                  isMarked ? ", marked for review" : ""
                }`}
                style={{
                  backgroundColor: background,
                  borderWidth: index === current ? 2 : 0,
                  borderColor: Colors.text,
                }}
                className="h-11 w-11 items-center justify-center rounded-full"
              >
                <Text style={{ color: textColor, fontWeight: "700" }}>{index + 1}</Text>
              </Pressable>
            </View>
          );
        })}
      </View>

      <View className="mt-3 flex-row flex-wrap gap-x-4 gap-y-1">
        {LEGEND.map((item) => (
          <View key={item.label} className="flex-row items-center">
            <View
              style={{ backgroundColor: item.color }}
              className="mr-1.5 h-3 w-3 rounded-full"
            />
            <AppText variant="caption" tone="muted">
              {item.label}
            </AppText>
          </View>
        ))}
      </View>

      <Button title="Close" variant="secondary" className="mt-5" onPress={onClose} />
    </View>
  );
}