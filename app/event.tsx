import ApiService from "@/services/ApiService";
import { Colors } from "@/constants/theme";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

// Events portal (PHP) opened through a one-time signed handoff URL.
// The URL is single-use and expires in ~90s, so it's fetched fresh every time
// this screen loads (and on retry) — never passed in or reused.
export default function EventScreen() {
  const webRef = useRef<WebView>(null);
  const canGoBackRef = useRef(false);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadHandoff = async () => {
    setError("");
    setUrl(null);
    try {
      const res = await ApiService.getEventHandoffUrl();
      const handoffUrl = res?.data?.url;
      if (!handoffUrl) throw new Error(res?.message || "Unable to open event.");
      setUrl(handoffUrl);
    } catch (e: any) {
      setError(e?.message || "Unable to open event. Please try again.");
    }
  };

  useEffect(() => {
    loadHandoff();
  }, []);

  // Android back: go back inside the portal first, then leave the screen.
  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener("hardwareBackPress", () => {
        if (canGoBackRef.current) {
          webRef.current?.goBack();
          return true;
        }
        return false;
      });
      return () => sub.remove();
    }, [])
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#F7CAC9" />

      {/* HEADER */}
      <LinearGradient
        colors={["#F7CAC9", "#F5F2DA"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <Text style={styles.headerTitle} numberOfLines={1}>
          Events
        </Text>
      </LinearGradient>

      {/* CONTENT */}
      {!!error ? (
        <View style={styles.centerBox}>
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>Couldn't open events</Text>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable
              onPress={loadHandoff}
              style={({ pressed }) => [
                styles.retryBtn,
                pressed && { opacity: 0.85 },
              ]}
            >
              <Text style={styles.retryBtnText}>Try Again</Text>
            </Pressable>
          </View>
        </View>
      ) : !url ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#2c3e50" />
          <Text style={styles.loadingText}>Opening event...</Text>
        </View>
      ) : (
        <WebView
          ref={webRef}
          source={{ uri: url }}
          style={{ flex: 1 }}
          sharedCookiesEnabled
          thirdPartyCookiesEnabled
          startInLoadingState
          onNavigationStateChange={(nav) => {
            canGoBackRef.current = nav.canGoBack;
          }}
          onHttpError={(e) => {
            if (e.nativeEvent.statusCode >= 400) {
              setError("Unable to open event. Please try again.");
            }
          }}
          onError={() =>
            setError("Network error. Please check your connection.")
          }
          renderLoading={() => (
            <View style={styles.webLoading}>
              <ActivityIndicator size="large" color="#2c3e50" />
              <Text style={styles.loadingText}>Loading event...</Text>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    flex: 1,
    marginLeft: 16,
    fontSize: 16,
    fontWeight: "700",
    color: "#2c3e50",
  },
  centerBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    fontWeight: "500",
    color: "#2c3e50",
  },
  errorCard: {
    width: "100%",
    borderRadius: 20,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.08)",
    padding: 20,
    alignItems: "center",
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 6,
  },
  errorText: {
    fontSize: 13.5,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 19,
    marginBottom: 16,
  },
  retryBtn: {
    backgroundColor: "#2c3e50",
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 999,
  },
  retryBtnText: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "800",
  },
  webLoading: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
});