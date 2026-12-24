import MenuGroup, { type MenuItem } from "@/components/profile/MenuGroup";
import {
  AppText,
  Avatar,
  ConfirmModal,
  ErrorState,
  Header,
  Icon,
  Loader,
  Screen,
  useToast,
} from "@/components/ui";
import type { IconName } from "@/components/ui/Icon";
import { Colors } from "@/constants/theme";
import { useApiData } from "@/hooks/use-api-data";
import { useOpenLink } from "@/hooks/use-open-link";
import ApiService from "@/services/ApiService";
import type { LinkedChildren } from "@/types/auth";
import type { StudentProfileData } from "@/types/profile";
import { CONFIG } from "@/utils/config";
import { getErrorMessage } from "@/utils/errors";
import { formatDate, genderLabel, toTitleCase } from "@/utils/format";
import { resetToLogin } from "@/utils/navigation";
import { setPendingLogin } from "@/utils/pendingLogin";
import { getStudentPhotoUrl } from "@/utils/student";
import Constants from "expo-constants";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { memo, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const fetchProfile = () =>
  ApiService.getStudentProfile().then((response) => response.data ?? null);

const fetchChildren = () =>
  ApiService.getLinkedChildren().then((response) => response.data ?? null);

const ERROR_MESSAGE = "Could not load the profile. Please try again.";

const PROFILE_PLACEHOLDER = require("@/assets/images/features/feedback.png");
const TAB_BAR_CLEARANCE = 96;

type DetailRow = {
  label: string;
  value?: string | number | null;
  icon: IconName;
  optional?: boolean;
};

// ── FLOATING HOOK ────────────────────────────────────────────────────
function useFloat(amplitude = 4, duration = 1600, delay = 0) {
  const v = useSharedValue(0);
  useEffect(() => {
    v.value = withSequence(
      withTiming(0, { duration: delay }),
      withRepeat(
        withSequence(
          withTiming(-amplitude, {
            duration,
            easing: Easing.inOut(Easing.sin),
          }),
          withTiming(amplitude * 0.6, {
            duration,
            easing: Easing.inOut(Easing.sin),
          })
        ),
        -1,
        true
      )
    );
  }, [v, amplitude, duration, delay]);

  return useAnimatedStyle(() => ({
    transform: [{ translateY: v.value }, { rotate: `${v.value * 0.3}deg` }],
  }));
}

// ── DETAIL CARD ──────────────────────────────────────────────────────
function DetailCard({
  label,
  value,
  icon,
  index,
}: {
  label: string;
  value: string | number;
  icon: IconName;
  index: number;
}) {
  const isAccent = index % 2 === 1;
  const iconColor = isAccent ? "#B58A00" : Colors.primary;
  const iconBg = isAccent ? "#FEF6E1" : "#E8F4FD";

  return (
    <View style={styles.detailCard}>
      <View style={[styles.detailIconBox, { backgroundColor: iconBg }]}>
        <Icon name={icon} size={18} color={iconColor} />
      </View>

      <Text numberOfLines={1} style={styles.detailLabel}>
        {label}
      </Text>

      <Text numberOfLines={3} style={styles.detailValue}>
        {String(value)}
      </Text>
    </View>
  );
}

// ── DETAIL SECTION ───────────────────────────────────────────────────
function DetailSection({
  title,
  rows,
  style,
}: {
  title: string;
  rows: DetailRow[];
  style?: object;
}) {
  const visibleRows = rows.filter(
    (row) => row.value !== undefined && row.value !== null && row.value !== ""
  );

  if (!visibleRows.length) return null;

  return (
    <View style={[styles.section, style]}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionBar} />
        <AppText variant="h3">{title}</AppText>
      </View>

      <View style={styles.detailGrid}>
        {visibleRows.map((row, index) => (
          <DetailCard
            key={`${title}-${row.label}`}
            label={row.label}
            value={row.value as string | number}
            icon={row.icon}
            index={index}
          />
        ))}
      </View>
    </View>
  );
}

// ── PROFILE HERO ─────────────────────────────────────────────────────
const ProfileHero = memo(function ProfileHero({
  name,
  classLine,
  rollNo,
  photo,
}: {
  name: string;
  classLine?: string;
  rollNo?: string | number;
  photo?: string | null;
}) {
  const floatStyle = useFloat(5, 1800);

  return (
    <View style={styles.heroCard}>
      <LinearGradient
        colors={["#1E293B", "#0F172A"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={["rgba(56,189,248,0.35)", "rgba(56,189,248,0)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.9, y: 0.8 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <View style={styles.heroInner}>
        <View style={styles.heroAvatarWrap}>
          <View style={styles.heroAvatarRing}>
            <Avatar name={name || "Student"} uri={photo} size={68} />
          </View>
          <View style={styles.heroOnlineDot} />
        </View>

        <View style={{ flex: 1, marginLeft: 14 }}>
          <View style={styles.heroBadge}>
            <View style={styles.heroBadgeDot} />
            <Text style={styles.heroBadgeText}>STUDENT PROFILE</Text>
          </View>

          <Text numberOfLines={2} style={styles.heroName}>
            {name || "Student"}
          </Text>

          {classLine ? (
            <Text numberOfLines={1} style={styles.heroClass}>
              {classLine}
            </Text>
          ) : null}

          {rollNo ? (
            <View style={styles.heroRollChip}>
              <Text style={styles.heroRollText}>Roll no. {rollNo}</Text>
            </View>
          ) : null}
        </View>

        <Animated.View style={[styles.heroArtWrap, floatStyle]}>
          <View style={styles.heroArtHalo} pointerEvents="none" />
          <Image
            source={PROFILE_PLACEHOLDER}
            style={styles.heroArtImg}
            contentFit="contain"
            transition={150}
          />
        </Animated.View>
      </View>
    </View>
  );
});

// ── SCREEN ───────────────────────────────────────────────────────────
export default function ProfileScreen() {
  const router = useRouter();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const { openWeb } = useOpenLink();

  const {
    data: profile,
    loading,
    refreshing,
    error,
    refresh,
    retry,
  } = useApiData<StudentProfileData | null>(fetchProfile, ERROR_MESSAGE);

  const { data: linked } = useApiData<LinkedChildren | null>(
    fetchChildren,
    "Could not load your children."
  );

  const [switching, setSwitching] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleRefresh = async () => {
    const message = await refresh();
    if (message) toast.show(message, "error");
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    await ApiService.logout();
    setConfirmOpen(false);
    resetToLogin(router);
  };

  const handleSwitchChild = async () => {
    if (switching) return;
    setSwitching(true);
    try {
      const response = await ApiService.getLinkedChildren();
      const students = response.data?.students ?? [];
      const tempToken = response.data?.tempToken;

      if (students.length < 2 || !tempToken) {
        toast.show("Only one child is linked to this number", "info");
        return;
      }

      setPendingLogin({ tempToken, students, mobile: "" });
      router.push({ pathname: "/student-selection", params: { switch: "true" } });
    } catch (e) {
      toast.show(
        getErrorMessage(e, "Could not load your children. Please try again."),
        "error"
      );
    } finally {
      setSwitching(false);
    }
  };

  const openLegal = (url: string, name: string) => {
    if (!url) {
      toast.show(`${name} link is not set up yet`, "info");
      return;
    }
    void openWeb(url);
  };

  if (loading) {
    return (
      <Screen edges={["top"]}>
        <Header title="Profile" showBack={false} />
        <Loader message="Loading profile" />
      </Screen>
    );
  }

  if (error && !profile) {
    return (
      <Screen edges={["top"]}>
        <Header title="Profile" showBack={false} />
        <ErrorState fullScreen message={error} onRetry={retry} />
      </Screen>
    );
  }

  const p: StudentProfileData = profile ?? {};
  const name = toTitleCase(p.stud_name ?? "");
  const classLine = [p.cor_name, p.branch_sub_name].filter(Boolean).join(" · ");
  const photo = getStudentPhotoUrl(p.stud_profile_pic);

  const helpItems: MenuItem[] = [
    {
      icon: "bell-outline",
      title: "Notifications",
      onPress: () => router.push("/notifications"),
    },
    {
      icon: "help-circle-outline",
      title: "Help & Support",
      onPress: () => router.push("/help-support"),
    },
    {
      icon: "file-document-outline",
      title: "Terms & Conditions",
      onPress: () => openLegal(CONFIG.TERMS_AND_CONDITIONS, "Terms"),
    },
    {
      icon: "shield-check-outline",
      title: "Privacy Policy",
      onPress: () => openLegal(CONFIG.PRIVACY_POLICY_URL, "Privacy policy"),
    },
  ];

  const hasSeveralChildren = (linked?.students?.length ?? 0) > 1;

  const accountItems: MenuItem[] = [
    ...(hasSeveralChildren
      ? [
          {
            icon: "account-switch-outline",
            title: "Switch child",
            subtitle: "View another child's details",
            onPress: handleSwitchChild,
          } as MenuItem,
        ]
      : []),
    {
      icon: "play-circle-outline",
      title: "App tour",
      subtitle: "See the welcome walkthrough again",
      onPress: () =>
        router.push({ pathname: "/welcome", params: { replay: "true" } }),
    },
    {
      icon: "logout",
      title: "Log out",
      destructive: true,
      onPress: () => setConfirmOpen(true),
    },
  ];

  const bottomSpacing = TAB_BAR_CLEARANCE + insets.bottom + 24;

  return (
    <Screen
      scroll
      edges={["top"]}
      refreshing={refreshing}
      onRefresh={handleRefresh}
    >
      <Header title="Profile" showBack={false} />

      <ProfileHero
        name={name}
        classLine={classLine}
        rollNo={p.stud_roll_no}
        photo={photo}
      />

      <DetailSection
        style={{ marginBottom: 24 }}
        title="Student details"
        rows={[
          { label: "School", value: p.short_name, icon: "school-outline", optional: true },
          { label: "Class", value: p.cor_name, icon: "book-open-variant", optional: true },
          {
            label: "Stream / section",
            value: p.branch_sub_name,
            icon: "google-classroom",
            optional: true,
          },
          { label: "Roll number", value: p.stud_roll_no, icon: "numeric", optional: true },
          {
            label: "Enrollment number",
            value: p.stud_enroll_no,
            icon: "card-account-details-outline",
            optional: true,
          },
          { label: "Date of birth", value: formatDate(p.stud_dob), icon: "cake-variant-outline" },
          { label: "Gender", value: genderLabel(p.stud_gender), icon: "gender-male-female" },
          {
            label: "Admission date",
            value: formatDate(p.admission_date),
            icon: "calendar-check-outline",
            optional: true,
          },
        ]}
      />

      <DetailSection
        style={{ marginBottom: 24 }}
        title="Guardian details"
        rows={[
          { label: "Father's name", value: p.stud_fathername, icon: "account-outline" },
          {
            label: "Father's mobile",
            value: p.stud_father_mobno,
            icon: "phone-outline",
            optional: true,
          },
          { label: "Mother's name", value: p.stud_mothername, icon: "account-heart-outline" },
          {
            label: "Mother's mobile",
            value: p.stud_mother_mobno,
            icon: "phone-outline",
            optional: true,
          },
          {
            label: "Registered mobile",
            value: p.stud_mobile,
            icon: "cellphone",
            optional: true,
          },
        ]}
      />

      <DetailSection
        style={{ marginBottom: 24 }}
        title="Address"
        rows={[
          {
            label: "Address",
            value: p.stud_full_permanent_address,
            icon: "map-marker-outline",
            optional: true,
          },
          { label: "City", value: p.perma_city, icon: "city-variant-outline", optional: true },
          { label: "State", value: p.perma_state, icon: "map-outline", optional: true },
          {
            label: "Pin code",
            value: p.perma_pincode,
            icon: "map-marker-radius-outline",
            optional: true,
          },
        ]}
      />

      <View style={{ marginBottom: 20 }}>
        <MenuGroup items={helpItems} />
      </View>
      <MenuGroup items={accountItems} />

      <AppText variant="caption" tone="muted" className="mt-6 text-center">
        Version {Constants.expoConfig?.version ?? "1.0.0"}
      </AppText>

      <View style={{ height: bottomSpacing }} />

      <ConfirmModal
        visible={confirmOpen}
        title="Log out?"
        message="You will need to log in again with an OTP."
        confirmLabel="Log out"
        destructive
        loading={loggingOut}
        onConfirm={handleLogout}
        onCancel={() => setConfirmOpen(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    borderRadius: 26,
    overflow: "hidden",
    marginBottom: 20,
    paddingVertical: 18,
    paddingHorizontal: 16,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 22,
    elevation: 10,
    backgroundColor: "#0F172A",
  },
  heroInner: {
    flexDirection: "row",
    alignItems: "center",
  },
  heroAvatarWrap: {
    position: "relative",
  },
  heroAvatarRing: {
    padding: 3,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.55)",
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  heroOnlineDot: {
    position: "absolute",
    right: 2,
    bottom: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#34D399",
    borderWidth: 2,
    borderColor: "#0F172A",
  },
  heroBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.12)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 6,
  },
  heroBadgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#38BDF8",
    marginRight: 6,
  },
  heroBadgeText: {
    color: "#BAE6FD",
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  heroName: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "800",
    lineHeight: 23,
  },
  heroClass: {
    color: "rgba(255,255,255,0.72)",
    fontSize: 12,
    fontWeight: "500",
    marginTop: 3,
  },
  heroRollChip: {
    alignSelf: "flex-start",
    marginTop: 8,
    backgroundColor: "rgba(255,255,255,0.14)",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  heroRollText: {
    color: "#E0F2FE",
    fontSize: 10.5,
    fontWeight: "700",
  },
  heroArtWrap: {
    width: 76,
    height: 76,
    alignItems: "center",
    justifyContent: "center",
  },
  heroArtHalo: {
    position: "absolute",
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: "rgba(56,189,248,0.22)",
  },
  heroArtImg: {
    width: 70,
    height: 70,
  },

  section: {
    width: "100%",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionBar: {
    width: 4,
    height: 20,
    borderRadius: 2,
    backgroundColor: Colors.primary,
    marginRight: 8,
  },

  detailGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },
  detailCard: {
    width: "48.5%",
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.06)",
    padding: 12,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  detailIconBox: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  detailLabel: {
    fontSize: 11,
    fontWeight: "500",
    color: "#64748B",
  },
  detailValue: {
    fontSize: 13.5,
    fontWeight: "700",
    color: "#0F172A",
    marginTop: 3,
    lineHeight: 18,
  },
});