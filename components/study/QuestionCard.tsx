import { AppText, Button, Card } from "@/components/ui";
import type { FlatQuestion } from "@/utils/question-bank";
import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, View } from "react-native";

function Tag({ text }: { text: string }) {
  return (
    <View className="rounded-full bg-line px-3 py-1">
      <AppText variant="caption" tone="muted" className="font-semibold">
        {text}
      </AppText>
    </View>
  );
}

type Props = {
  question: FlatQuestion;
  number: number;
  onOpenImage: (url: string) => void;
};

export default function QuestionCard({ question, number, onOpenImage }: Props) {
  const [showAnswer, setShowAnswer] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <Card className="mb-3">
      <View className="mb-3 flex-row flex-wrap items-center gap-2">
        <View className="rounded-full bg-primary-soft px-3 py-1">
          <AppText variant="caption" tone="primary" className="font-bold">
            Q{number}
          </AppText>
        </View>
        {question.marks > 0 ? (
          <Tag text={`${question.marks} ${question.marks === 1 ? "mark" : "marks"}`} />
        ) : null}
        {question.type ? <Tag text={question.type} /> : null}
      </View>

      <AppText selectable>{question.text}</AppText>

      {question.image && !imageFailed ? (
        <Pressable
          onPress={() => onOpenImage(question.image!)}
          accessibilityRole="imagebutton"
          accessibilityLabel="Open question image"
          className="mt-3 overflow-hidden rounded-xl"
        >
          <Image
            source={{ uri: question.image }}
            style={{ width: "100%", height: 180 }}
            contentFit="contain"
            onError={() => setImageFailed(true)}
          />
        </Pressable>
      ) : null}

      {question.options.length > 0 ? (
        <View className="mt-3 gap-2">
          {question.options.map(([letter, text]) => (
            <View
              key={letter}
              className="flex-row rounded-xl border border-line px-3 py-2"
            >
              <AppText variant="bodyBold" className="mr-2">
                {letter}.
              </AppText>
              <AppText className="flex-1">{text}</AppText>
            </View>
          ))}
        </View>
      ) : null}

      {question.answer ? (
        <>
          <Button
            title={showAnswer ? "Hide answer" : "Show answer"}
            variant="ghost"
            size="sm"
            fullWidth={false}
            className="mt-3"
            onPress={() => setShowAnswer((value) => !value)}
          />
          {showAnswer ? (
            <View className="mt-2 rounded-xl bg-primary-soft p-3">
              <AppText variant="label" tone="primary">
                Answer
              </AppText>
              <AppText className="mt-1" selectable>
                {question.answer}
              </AppText>
            </View>
          ) : null}
        </>
      ) : null}
    </Card>
  );
}