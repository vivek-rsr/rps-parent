
import { Colors } from "@/constants/theme";
import { StatusBar } from "expo-status-bar";
import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  View,
} from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";

type Props = {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  edges?: Edge[];
  refreshing?: boolean;
  onRefresh?: () => void;
  className?: string;
};

export default function Screen({
  children,
  scroll = false,
  padded = true,
  edges = ["top", "bottom"],
  refreshing = false,
  onRefresh,
  className = "",
}: Props) {
  return (
    <SafeAreaView
      edges={edges}
      style={{ flex: 1, backgroundColor: Colors.background }}
    >
      <StatusBar style="dark" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {scroll ? (
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{
              flexGrow: 1,
              paddingHorizontal: padded ? 16 : 0,
              paddingBottom: 40,
            }}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="none"
            showsVerticalScrollIndicator={false}
            automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
            refreshControl={
              onRefresh ? (
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={[Colors.primary]}
                  tintColor={Colors.primary}
                />
              ) : undefined
            }
          >
            <View className={`flex-1 ${className}`}>
              {children}
            </View>
          </ScrollView>
        ) : (
          <View className={`flex-1 ${padded ? "px-4" : ""} ${className}`}>
            {children}
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
