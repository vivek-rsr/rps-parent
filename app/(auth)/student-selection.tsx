import {
  AppText,
  Avatar,
  Button,
  Card,
  Header,
  Icon,
  Screen,
  useToast,
} from "@/components/ui";
import { Colors } from "@/constants/theme";
import ApiService from "@/services/ApiService";
import type { StudentSummary } from "@/types/auth";
import { extractTokens } from "@/utils/auth-tokens";
import { ApiError, getErrorMessage } from "@/utils/errors";
import { toTitleCase } from "@/utils/format";
import { resetToHome, resetToLogin } from "@/utils/navigation";
import { clearPendingLogin, getPendingLogin } from "@/utils/pendingLogin";
import { continueAfterLogin } from "@/utils/postLogin";
import { saveSelectedStudent } from "@/utils/session";
import { getClassLabel, getStudentPhotoUrl } from "@/utils/student";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

export default function StudentSelectionScreen() {
  const router = useRouter();
  const toast = useToast();
  const { switch: switchParam } = useLocalSearchParams<{ switch?: string }>();
  const isSwitching = switchParam === "true";

  const [pending] = useState(() => getPendingLogin());
  const [selectingId, setSelectingId] = useState<string | number | null>(null);

  // If the parent leaves without choosing, forget the short-lived token.
  useEffect(() => {
    return () => {
      if (isSwitching) clearPendingLogin();
    };
  }, [isSwitching]);

  // Development hint: if the list has no class name, show which fields it
  // does have, so the right one can be used.
  useEffect(() => {
    if (!__DEV__ || !pending || pending.students.length === 0) return;
    if (!pending.students.some((student) => getClassLabel(student))) {
      console.warn(
        "Student list has no class name. Fields:",
        Object.keys(pending.students[0])
      );
    }
  }, [pending]);

  // Nothing pending (for example the app was restarted): back to login.
  if (!pending) return <Redirect href="/login" />;

  const handleSelect = async (student: StudentSummary) => {
    if (selectingId !== null) return;
    setSelectingId(student.id);
    try {
      const data = await ApiService.selectStudent(
        student.id,
        pending.tempToken
      );

      // The server's token field names vary, so look for them rather than
      // assume. Nothing undefined is ever saved.
      const tokens = extractTokens(data);
      if (!tokens) {
        if (__DEV__) {  
          console.warn(
            "select-student: no token found. Response fields:",
            Object.keys((data as object) ?? {})
          );
        }
        throw new ApiError("Could not sign in to this child. Please try again.");
      }

      await ApiService.setSessionTokens(tokens);
      await saveSelectedStudent(student);
      clearPendingLogin();

      if (isSwitching) {
        resetToHome(router);
      } else {
        await continueAfterLogin(router, pending.mobile);
      }
    } catch (e) {
      toast.show(
        getErrorMessage(e, "Could not select this child. Please try again."),
        "error"
      );
      setSelectingId(null);
    }
  };

  return (
    <Screen scroll>
      <Header
        title={isSwitching ? "Switch child" : "Select your child"}
        subtitle={
          isSwitching
            ? "Choose a child to view"
            : `Linked to +91 ${pending.mobile}`
        }
        showBack={isSwitching}
      />

      <View className="gap-3 pt-2">
        {pending.students.map((student) => {
          const isSelecting = selectingId === student.id;
          const classLine = getClassLabel(student);

          return (
            <Card
              key={student.id}
              onPress={() => handleSelect(student)}
              accessibilityLabel={`Continue as ${student.name}`}
              className={selectingId !== null && !isSelecting ? "opacity-50" : ""}
            >
              <View className="flex-row items-center">
                <Avatar
                  name={student.name}
                  uri={getStudentPhotoUrl(student.profile)}
                  size={56}
                />
                <View className="ml-4 flex-1">
                  <AppText variant="bodyBold" numberOfLines={1}>
                    {toTitleCase(student.name)}
                  </AppText>
                  {classLine ? (
                    <AppText
                      variant="caption"
                      tone="primary"
                      className="font-semibold"
                      numberOfLines={1}
                    >
                      {classLine}
                    </AppText>
                  ) : null}
                  {student.rollNumber ? (
                    <AppText variant="caption" tone="muted">
                      Roll no. {student.rollNumber}
                    </AppText>
                  ) : null}
                </View>
                {isSelecting ? (
                  <ActivityIndicator color={Colors.primary} />
                ) : (
                  <Icon name="chevron-right" size={24} color={Colors.silver} />
                )}
              </View>
            </Card>
          );
        })}
      </View>

      {!isSwitching ? (
        <Button
          title="Use a different number"
          variant="ghost"
          className="mt-6"
          disabled={selectingId !== null}
          onPress={() => {
            clearPendingLogin();
            resetToLogin(router);
          }}
        />
      ) : null}
    </Screen>
  );
}  