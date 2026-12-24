import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Animated,
  Easing,
  Modal,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
  RefreshControl,
  StyleProp,
  ViewStyle,
} from "react-native";

import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";

import ApiService from "@/services/ApiService";
import type { Leave, LeaveBalance, LeaveStatus } from "@/types/leave";

/* -------------------------------------------------------------------------- */
/*  Theme                                                                     */
/* -------------------------------------------------------------------------- */

const C = {
  background: "#FFF9EF",
  card: "#FFFFFF",
  primary: "#0E999C",
  dark: "#08777D",
  light: "#E5F5EE",
  text: "#172B3A",
  muted: "#7A858D",
  border: "#EEEAE1",
  green: "#20B66B",
  greenBg: "#D9F5E0",
  orange: "#F28A32",
  orangeBg: "#FFF0D9",
  red: "#E65353",
  redBg: "#FFE1DE",
  grey: "#8A949B",
  greyBg: "#ECEEF0",
};

/* -------------------------------------------------------------------------- */
/*  Types and data                                                            */
/* -------------------------------------------------------------------------- */

type IconName = React.ComponentProps<typeof Ionicons>["name"];
type McIconName = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

type TimelineStep = {
  label: string;
  state: "done" | "active" | "bad" | "todo";
  icon: IconName;
};

const TABS = [
  { id: "dashboard", label: "Home", icon: "home" },
  { id: "history", label: "History", icon: "time" },
] as const;

type TabId = (typeof TABS)[number]["id"];

const QUICK_REASONS: { label: string; icon: IconName }[] = [
  { label: "Not feeling well", icon: "thermometer-outline" },
  { label: "Family function", icon: "people-outline" },
  { label: "Exam preparation", icon: "book-outline" },
  { label: "Travel", icon: "airplane-outline" },
  { label: "Medical appointment", icon: "medkit-outline" },
];

const formatDate = (date: Date) => {
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// "AARAV KUMAR SHARMA" -> "Aarav"
const toFirstName = (fullName: string) => {
  const first = fullName.trim().split(/\s+/)[0] || "";
  return first ? first.charAt(0).toUpperCase() + first.slice(1).toLowerCase() : "";
};

// "2026-12-22" (from the server) -> "22 Dec 2026"
const formatIso = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return formatDate(new Date(y, m - 1, d));
};

// Date -> "2026-12-22" (what the server expects), in local time
const toApiDate = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const getDays = (start: Date, end: Date) => {
  const first = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const last = new Date(end.getFullYear(), end.getMonth(), end.getDate());

  return Math.round((last.getTime() - first.getTime()) / 86400000) + 1;
};

const getTimeline = (status: LeaveStatus): TimelineStep[] => {
  const submitted: TimelineStep = {
    label: "Application submitted",
    state: "done",
    icon: "paper-plane",
  };

  if (status === "Pending") {
    return [
      submitted,
      { label: "Class teacher review", state: "active", icon: "time" },
      { label: "Final decision", state: "todo", icon: "flag-outline" },
    ];
  }

  if (status === "Approved") {
    return [
      submitted,
      { label: "Class teacher review", state: "done", icon: "person" },
      { label: "Leave approved", state: "done", icon: "checkmark-circle" },
    ];
  }

  if (status === "Rejected") {
    return [
      submitted,
      { label: "Class teacher review", state: "done", icon: "person" },
      { label: "Leave rejected", state: "bad", icon: "close-circle" },
    ];
  }

  return [
    submitted,
    { label: "Cancelled by you", state: "bad", icon: "close-circle" },
  ];
};

/* -------------------------------------------------------------------------- */
/*  Small animated building blocks                                            */
/* -------------------------------------------------------------------------- */

// Fades and slides content in. Used for lists so they arrive one by one.
const FadeInUp = ({
  delay = 0,
  style,
  children,
}: {
  delay?: number;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) => {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 420,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [progress, delay]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [16, 0],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};

// Springs down on press so every tap feels acknowledged.
const PressableScale = ({
  onPress,
  disabled,
  style,
  containerStyle,
  children,
}: {
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) => {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (value: number) =>
    Animated.spring(scale, {
      toValue: value,
      speed: 32,
      bounciness: 6,
      useNativeDriver: true,
    }).start();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      onPressIn={() => animateTo(0.96)}
      onPressOut={() => animateTo(1)}
      style={containerStyle}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
};

// Gentle idle float for empty-state illustrations.
const FloatingIcon = ({
  name,
  size,
  color,
}: {
  name: McIconName;
  size: number;
  color: string;
}) => {
  const y = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(y, {
          toValue: -8,
          duration: 1200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(y, {
          toValue: 0,
          duration: 1200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    loop.start();
    return () => loop.stop();
  }, [y]);

  return (
    <Animated.View style={{ transform: [{ translateY: y }] }}>
      <MaterialCommunityIcons name={name} size={size} color={color} />
    </Animated.View>
  );
};

// Bottom tab item whose icon bounces when it becomes active.
const NavItem = ({
  tab,
  selected,
  onPress,
}: {
  tab: (typeof TABS)[number];
  selected: boolean;
  onPress: () => void;
}) => {
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (selected) {
      scale.setValue(0.65);
      Animated.spring(scale, {
        toValue: 1,
        friction: 4,
        tension: 120,
        useNativeDriver: true,
      }).start();
    }
  }, [selected, scale]);

  return (
    <Pressable style={styles.navItem} onPress={onPress}>
      <Animated.View style={{ transform: [{ scale }] }}>
        <Ionicons
          name={(selected ? tab.icon : `${tab.icon}-outline`) as IconName}
          size={24}
          color={selected ? C.primary : "#A2A2A2"}
        />
      </Animated.View>

      <Text style={[styles.navLabel, selected && styles.navLabelActive]}>
        {tab.label}
      </Text>
    </Pressable>
  );
};

/* -------------------------------------------------------------------------- */
/*  Leave guide banner (one friendly banner with the quick steps)             */
/* -------------------------------------------------------------------------- */

const GUIDE_STEPS: { icon: IconName; label: string; color: string }[] = [
  { icon: "calendar", label: "Pick dates", color: "#FF7A93" },
  { icon: "pencil", label: "Add reason", color: "#FFB020" },
  { icon: "paper-plane", label: "Send it", color: "#34C27A" },
  { icon: "school", label: "Teacher OK", color: "#4DA3FF" },
];

// One sticker-style step: pops in, then hops in turn like a little wave.
const GuideStepTile = ({
  step,
  index,
}: {
  step: (typeof GUIDE_STEPS)[number];
  index: number;
}) => {
  const pop = useRef(new Animated.Value(0)).current;
  const hop = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(250 + index * 120),
      Animated.spring(pop, {
        toValue: 1,
        friction: 5,
        tension: 90,
        useNativeDriver: true,
      }),
    ]).start();

    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(index * 300),
        Animated.timing(hop, {
          toValue: 1,
          duration: 250,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(hop, {
          toValue: 0,
          duration: 250,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.delay((GUIDE_STEPS.length - 1 - index) * 300 + 1200),
      ])
    );

    loop.start();
    return () => loop.stop();
  }, [index, pop, hop]);

  return (
    <Animated.View
      style={[styles.guideStepTile, { transform: [{ scale: pop }] }]}
    >
      <Text style={styles.guideStepNum}>{index + 1}</Text>

      <Animated.View
        style={[
          styles.guideStepIcon,
          {
            backgroundColor: step.color,
            transform: [
              {
                translateY: hop.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, -6],
                }),
              },
            ],
          },
        ]}
      >
        <Ionicons name={step.icon} size={21} color="#FFF" />
      </Animated.View>

      <Text style={styles.guideStepLabel}>{step.label}</Text>
    </Animated.View>
  );
};

const LeaveGuideBanner = ({ name, limit }: { name: string; limit: number }) => {
  const float = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loops = [
      Animated.loop(
        Animated.sequence([
          Animated.timing(float, {
            toValue: 1,
            duration: 1100,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(float, {
            toValue: 0,
            duration: 1100,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      ),
      Animated.loop(
        Animated.timing(spin, {
          toValue: 1,
          duration: 9000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ),
    ];

    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [float, spin]);

  const facts: { icon: IconName; text: string }[] = [
    { icon: "star", text: `${limit} days a year` },
    { icon: "layers", text: "No clashing dates" },
    { icon: "close-circle", text: "Cancel while Pending" },
  ];

  return (
    <FadeInUp>
      <View style={styles.guideBanner}>
        <View style={styles.guideBlobA} />
        <View style={styles.guideBlobB} />

        {/* Twinkling stars */}
        <Animated.View
          style={[
            styles.guideDeco,
            {
              top: 16,
              right: 96,
              transform: [
                {
                  rotate: spin.interpolate({
                    inputRange: [0, 1],
                    outputRange: ["0deg", "360deg"],
                  }),
                },
              ],
            },
          ]}
        >
          <Ionicons name="star" size={16} color="rgba(255,226,102,0.95)" />
        </Animated.View>

        <Animated.View
          style={[
            styles.guideDeco,
            {
              top: 78,
              right: 14,
              transform: [
                {
                  translateY: float.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -5],
                  }),
                },
              ],
            },
          ]}
        >
          <Ionicons name="star" size={12} color="rgba(255,255,255,0.7)" />
        </Animated.View>

        {/* Title + backpack mascot */}
        <View style={styles.guideTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.guideHi}>Hi {name || "there"}!</Text>

            <Text style={styles.guideTitle}>Need a day off?</Text>

            <Text style={styles.guideSub}>Just follow these 4 steps</Text>
          </View>

          <Animated.View
            style={[
              styles.guideMascot,
              {
                transform: [
                  {
                    translateY: float.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -6],
                    }),
                  },
                  {
                    rotate: float.interpolate({
                      inputRange: [0, 1],
                      outputRange: ["-6deg", "6deg"],
                    }),
                  },
                ],
              },
            ]}
          >
            <MaterialCommunityIcons name="bag-personal" size={34} color="#FFF" />
          </Animated.View>
        </View>

        {/* Steps */}
        <View style={styles.guideSteps}>
          {GUIDE_STEPS.map((step, i) => (
            <GuideStepTile key={step.label} step={step} index={i} />
          ))}
        </View>

        {/* Quick facts */}
        <View style={styles.guideFacts}>
          {facts.map((fact) => (
            <View key={fact.text} style={styles.guideFact}>
              <Ionicons name={fact.icon} size={13} color={C.dark} />

              <Text style={styles.guideFactText}>{fact.text}</Text>
            </View>
          ))}
        </View>
      </View>
    </FadeInUp>
  );
};

/* -------------------------------------------------------------------------- */
/*  Screen                                                                    */
/* -------------------------------------------------------------------------- */

export default function LeaveScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [leaves, setLeaves] = useState<Leave[]>([]);

  // Application form
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [reason, setReason] = useState("");
  const [formError, setFormError] = useState("");

  // Date picker
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<"start" | "end">("start");
  const [pickerValue, setPickerValue] = useState(new Date());

  // Submission
  const [loading, setLoading] = useState(false);
  const [successVisible, setSuccessVisible] = useState(false);
  const [submittedCode, setSubmittedCode] = useState("");

  // History detail
  const [selectedLeave, setSelectedLeave] = useState<Leave | null>(null);
  const [sheetError, setSheetError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  // Data from the server
  const [studentName, setStudentName] = useState("");
  const [balance, setBalance] = useState<LeaveBalance | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState("");

  const loadData = async (pullToRefresh = false) => {
    if (pullToRefresh) setRefreshing(true);

    try {
      const [leavesRes, balanceRes] = await Promise.all([
        ApiService.getLeaves(),
        ApiService.getLeaveBalance(),
      ]);

      setLeaves(leavesRes.data.leaves);
      setBalance(balanceRes.data);
      setLoadError("");
    } catch (e: any) {
      setLoadError(e?.message || "Could not load your leaves.");
    } finally {
      setLoadingData(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // The student's name comes from their profile (stud_name);
  // the banner says "Hi there!" until it loads
  useEffect(() => {
    let cancelled = false;

    ApiService.getStudentProfile()
      .then((res) => {
        if (!cancelled) setStudentName(toFirstName(res.data?.stud_name ?? ""));
      })
      .catch(() => {
        // keep the friendly fallback
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Animations
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const prevTabIndex = useRef(0);

  const [navWidth, setNavWidth] = useState(0);
  const indicatorX = useRef(new Animated.Value(0)).current;

  const durationScale = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const successScale = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;

  // Slide direction follows the tab order, so moving right slides in from the right.
  useEffect(() => {
    const index = TABS.findIndex((t) => t.id === activeTab);
    const direction = index >= prevTabIndex.current ? 1 : -1;
    prevTabIndex.current = index;

    fadeAnim.setValue(0);
    slideAnim.setValue(32 * direction);

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 260,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 9,
        tension: 70,
        useNativeDriver: true,
      }),
    ]).start();
  }, [activeTab, fadeAnim, slideAnim]);

  // Sliding indicator above the active tab.
  useEffect(() => {
    if (!navWidth) return;

    const index = TABS.findIndex((t) => t.id === activeTab);

    Animated.spring(indicatorX, {
      toValue: index * (navWidth / TABS.length),
      friction: 8,
      tension: 80,
      useNativeDriver: true,
    }).start();
  }, [activeTab, navWidth, indicatorX]);

  // Total days
  const totalDays = useMemo(() => {
    if (!startDate || !endDate || endDate < startDate) {
      return 0;
    }

    return getDays(startDate, endDate);
  }, [startDate, endDate]);

  // Duration card pops whenever the day count changes.
  useEffect(() => {
    if (totalDays > 0) {
      durationScale.setValue(0.92);
      Animated.spring(durationScale, {
        toValue: 1,
        friction: 4,
        tension: 110,
        useNativeDriver: true,
      }).start();
    }
  }, [totalDays, durationScale]);

  // Success modal: check pops in, a ring pulses behind it.
  useEffect(() => {
    if (!successVisible) return;

    successScale.setValue(0);
    pulse.setValue(0);

    Animated.spring(successScale, {
      toValue: 1,
      friction: 5,
      tension: 90,
      useNativeDriver: true,
    }).start();

    const loop = Animated.loop(
      Animated.timing(pulse, {
        toValue: 1,
        duration: 1400,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      })
    );

    loop.start();
    return () => loop.stop();
  }, [successVisible, successScale, pulse]);

  const shake = () => {
    Animated.sequence(
      [10, -10, 8, -8, 0].map((value) =>
        Animated.timing(shakeAnim, {
          toValue: value,
          duration: 55,
          useNativeDriver: true,
        })
      )
    ).start();
  };

  const failWith = (message: string) => {
    setFormError(message);
    shake();
  };

  // Back arrow: from History go to Home first, from Home leave the screen
  const goBack = () => {
    if (activeTab !== "dashboard") {
      setActiveTab("dashboard");
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  const changeTab = (tab: TabId) => {
    setActiveTab(tab);
  };

  const resetForm = () => {
    setStartDate(null);
    setEndDate(null);
    setReason("");
    setFormError("");
  };

  const openDatePicker = (target: "start" | "end") => {
    setPickerTarget(target);

    setPickerValue(
      target === "start"
        ? startDate || new Date()
        : endDate || startDate || new Date()
    );

    setPickerVisible(true);
  };

  const handleDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (Platform.OS === "android") {
      setPickerVisible(false);
    }

    if (event.type === "dismissed" || !selectedDate) {
      return;
    }

    setFormError("");

    if (pickerTarget === "start") {
      setStartDate(selectedDate);

      if (endDate && endDate < selectedDate) {
        setEndDate(null);
      }
    } else {
      if (startDate && selectedDate < startDate) {
        failWith("End date cannot be earlier than start date.");
        return;
      }

      setEndDate(selectedDate);
    }

    setPickerValue(selectedDate);
  };

  const submitApplication = async () => {
    if (!startDate || !endDate) {
      failWith("Please select your start and end dates.");
      return;
    }

    if (endDate < startDate) {
      failWith("End date cannot be earlier than start date.");
      return;
    }

    if (!reason.trim()) {
      failWith("Please enter your reason for leave.");
      return;
    }

    setFormError("");
    setLoading(true);

    try {
      const res = await ApiService.applyLeave(
        toApiDate(startDate),
        toApiDate(endDate),
        reason.trim()
      );

      setSubmittedCode(res.data.code);
      setSuccessVisible(true);
      resetForm();
      loadData(); // refresh the list and the balance
    } catch (e: any) {
      // e.g. "You can take only 12 more day(s) of leave in 2026"
      failWith(e?.message || "Could not submit your application.");
    } finally {
      setLoading(false);
    }
  };

  const cancelLeave = async (id: number) => {
    setSheetError("");
    setCancelling(true);

    try {
      const res = await ApiService.cancelLeave(id);

      setLeaves((previous) => previous.map((l) => (l.id === id ? res.data : l)));
      setSelectedLeave(res.data);
      loadData(); // the cancelled days go back into the balance
    } catch (e: any) {
      setSheetError(e?.message || "Could not cancel this request.");
    } finally {
      setCancelling(false);
    }
  };

  /* ------------------------------ Status helpers ------------------------------ */

  const getStatusStyle = (status: LeaveStatus) => {
    if (status === "Approved") {
      return {
        bg: C.greenBg,
        color: "#16874A",
        accent: C.green,
        icon: "checkmark-circle" as IconName,
      };
    }

    if (status === "Rejected") {
      return {
        bg: C.redBg,
        color: C.red,
        accent: C.red,
        icon: "close-circle" as IconName,
      };
    }

    if (status === "Cancelled") {
      return {
        bg: C.greyBg,
        color: "#5E6870",
        accent: C.grey,
        icon: "remove-circle" as IconName,
      };
    }

    return {
      bg: C.orangeBg,
      color: "#D8791D",
      accent: C.orange,
      icon: "time" as IconName,
    };
  };

  const renderStatus = (status: LeaveStatus) => {
    const s = getStatusStyle(status);

    return (
      <View style={[styles.statusBadge, { backgroundColor: s.bg }]}>
        <Ionicons name={s.icon} size={13} color={s.color} />

        <Text style={[styles.statusText, { color: s.color }]}>{status}</Text>
      </View>
    );
  };

  /* ------------------------------- Date fields ------------------------------- */

  const renderDateField = (
    title: string,
    date: Date | null,
    target: "start" | "end"
  ) => (
    <PressableScale
      containerStyle={{ flex: 1 }}
      style={[styles.dateField, date && styles.dateFieldSelected]}
      onPress={() => openDatePicker(target)}
    >
      <View style={styles.dateIcon}>
        <Ionicons
          name={date ? "calendar" : "calendar-outline"}
          size={22}
          color={C.primary}
        />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.dateLabel}>{title}</Text>

        <Text style={[styles.dateValue, !date && { color: C.muted }]}>
          {date ? formatDate(date) : "Choose date"}
        </Text>
      </View>

      <Ionicons
        name={date ? "checkmark-circle" : "chevron-down"}
        size={date ? 19 : 17}
        color={date ? C.green : C.primary}
      />
    </PressableScale>
  );

  /* -------------------------------- Leave card -------------------------------- */

  const renderLeaveCard = (item: Leave, index: number) => {
    const s = getStatusStyle(item.status);

    return (
      <FadeInUp key={item.id} delay={index * 90}>
        <PressableScale
          style={[styles.leaveCard, { borderLeftColor: s.accent }]}
          onPress={() => {
            setSheetError("");
            setSelectedLeave(item);
          }}
        >
          <View style={[styles.leaveIcon, { backgroundColor: s.bg }]}>
            <Ionicons name={s.icon} size={23} color={s.color} />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.leaveDate}>
              {formatIso(item.startDate)}
              {item.endDate !== item.startDate
                ? ` - ${formatIso(item.endDate)}`
                : ""}
            </Text>

            <Text style={styles.leaveSub} numberOfLines={1}>
              {item.reason}
            </Text>
          </View>

          {renderStatus(item.status)}

          <Ionicons name="chevron-forward" size={19} color={C.muted} />
        </PressableScale>
      </FadeInUp>
    );
  };

  // Shows a spinner, an error with Retry, an empty state, or the cards
  const renderList = (items: Leave[], emptyTitle: string, emptyText: string) => {
    if (loadingData) {
      return (
        <View style={styles.loadingBox}>
          <ActivityIndicator color={C.primary} />

          <Text style={styles.loadingText}>Loading your leaves...</Text>
        </View>
      );
    }

    if (loadError && leaves.length === 0) {
      return (
        <View style={styles.errorState}>
          <Ionicons name="cloud-offline-outline" size={42} color={C.red} />

          <Text style={styles.errorStateText}>{loadError}</Text>

          <PressableScale
            style={styles.retryButton}
            onPress={() => {
              setLoadingData(true);
              loadData();
            }}
          >
            <Ionicons name="refresh" size={17} color="#FFF" />

            <Text style={styles.retryText}>Try again</Text>
          </PressableScale>
        </View>
      );
    }

    return items.length > 0
      ? items.map(renderLeaveCard)
      : renderEmpty(emptyTitle, emptyText);
  };

  const renderEmpty = (title: string, text: string) => (
    <View style={styles.emptyState}>
      <FloatingIcon name="calendar-blank-outline" size={56} color={C.primary} />

      <Text style={styles.emptyTitle}>{title}</Text>

      <Text style={styles.emptyText}>{text}</Text>
    </View>
  );

  /* -------------------------------- Dashboard -------------------------------- */

  const renderDashboard = () => (
    <>
      {/* Friendly guide banner */}
      <LeaveGuideBanner name={studentName} limit={balance?.limit ?? 15} />

      {/* Apply form, right on the home screen */}
      {renderApplyForm()}

      {/* Recent applications */}
      <View style={[styles.sectionHeader, { marginTop: 30 }]}>
        <Text style={styles.sectionTitle}>Recent Applications</Text>

        <Pressable onPress={() => changeTab("history")}>
          <Text style={styles.viewAll}>View All →</Text>
        </Pressable>
      </View>

      {renderList(
        leaves.slice(0, 3),
        "No applications yet!",
        "Your leave applications will appear here."
      )}
    </>
  );

  /* -------------------------------- Apply form -------------------------------- */

  const renderApplyForm = () => (
    <>
      <Text style={styles.fieldHeading}>Select Date Range</Text>

      <View style={styles.dateRow}>
        {renderDateField("Start Date", startDate, "start")}

        {renderDateField("End Date", endDate, "end")}
      </View>

      {/* Duration */}
      <Animated.View
        style={[styles.durationCard, { transform: [{ scale: durationScale }] }]}
      >
        <View style={styles.durationIcon}>
          <Ionicons name="hourglass-outline" size={23} color={C.primary} />
        </View>

        <View style={{ flex: 1, alignItems: "center" }}>
          <Text style={styles.durationTitle}>Total Leave Days</Text>

          <Text style={styles.durationValue}>
            {totalDays > 0
              ? `${totalDays} ${totalDays > 1 ? "Days" : "Day"}`
              : "Select dates"}
          </Text>

          <Text style={styles.durationHint}>
            {totalDays > 0
              ? balance && totalDays > balance.remaining
                ? `Only ${balance.remaining} day(s) left this year`
                : "Your selected leave duration"
              : "Duration will calculate automatically"}
          </Text>
        </View>

        {totalDays > 0 && (
          <Ionicons name="checkmark-circle" size={23} color={C.green} />
        )}
      </Animated.View>

      {/* Reason */}
      <View style={styles.reasonHeader}>
        <Text style={styles.fieldHeading}>Reason for Leave</Text>

        <Text style={styles.required}>*</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.chipRow}
      >
        {QUICK_REASONS.map((item) => {
          const selected = reason === item.label;

          return (
            <PressableScale
              key={item.label}
              style={[styles.reasonChip, selected && styles.reasonChipSelected]}
              onPress={() => {
                setReason(item.label);
                setFormError("");
              }}
            >
              <Ionicons
                name={item.icon}
                size={16}
                color={selected ? "#FFF" : C.primary}
              />

              <Text
                style={[
                  styles.reasonChipText,
                  selected && styles.reasonChipTextSelected,
                ]}
              >
                {item.label}
              </Text>
            </PressableScale>
          );
        })}
      </ScrollView>

      <TextInput
        style={styles.reasonInput}
        placeholder="Please explain why you need leave..."
        placeholderTextColor="#A0A0A0"
        multiline
        maxLength={500}
        value={reason}
        onChangeText={(text) => {
          setReason(text);
          setFormError("");
        }}
        textAlignVertical="top"
        selectionColor={C.primary}
      />

      <View style={styles.reasonFooter}>
        <Text style={styles.reasonHint}>Pick a quick reason or write your own.</Text>

        <Text
          style={[styles.characterCount, reason.length > 450 && { color: C.red }]}
        >
          {reason.length}/500
        </Text>
      </View>

      {/* Inline error */}
      {formError ? (
        <FadeInUp key={formError}>
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={18} color={C.red} />

            <Text style={styles.errorText}>{formError}</Text>
          </View>
        </FadeInUp>
      ) : null}

      {/* Submit */}
      <Animated.View style={{ transform: [{ translateX: shakeAnim }] }}>
        <PressableScale
          disabled={loading}
          style={[styles.submitButton, loading && { opacity: 0.7 }]}
          onPress={submitApplication}
        >
          {loading ? (
            <>
              <ActivityIndicator color="#FFFFFF" size="small" />

              <Text style={styles.submitText}>Submitting...</Text>
            </>
          ) : (
            <>
              <Ionicons name="send" size={19} color="#FFF" />

              <Text style={styles.submitText}>Submit Application</Text>

              <Ionicons name="arrow-forward" size={19} color="#FFF" />
            </>
          )}
        </PressableScale>
      </Animated.View>

    </>
  );

  /* --------------------------------- History --------------------------------- */

  const renderHistory = () => (
    <>
      <View style={styles.historyBanner}>
        <View style={styles.historyBannerIcon}>
          <MaterialCommunityIcons
            name="history"
            size={30}
            color={C.primary}
          />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.bannerTitle}>Your Leave History</Text>

          <Text style={styles.bannerSubtitle}>
            Tap any request to see its progress.
          </Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>All Applications</Text>

        <Text style={styles.historyCount}>{leaves.length} Requests</Text>
      </View>

      {renderList(
        leaves,
        "No leave history",
        "Your submitted applications will appear here."
      )}
    </>
  );

  /* ---------------------------------- Render ---------------------------------- */

  const indicatorWidth = navWidth ? navWidth / TABS.length : 0;

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <PressableScale
            style={styles.backButton}
            onPress={goBack}
          >
            <Ionicons name="arrow-back" size={22} color={C.text} />
          </PressableScale>

          <View>
            <Text style={styles.headerTitle}>
              {activeTab === "history" ? "Leave History" : "Apply for Leave"}
            </Text>

            <Text style={styles.headerSubtitle}>
              {activeTab === "history"
                ? "Track all your requests."
                : "Pick your dates and tell us why."}
            </Text>
          </View>
        </View>

        <View style={styles.headerIcon}>
          <Ionicons name="calendar-outline" size={24} color={C.primary} />
        </View>
      </View>

      {/* Main content */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadData(true)}
              tintColor={C.primary}
              colors={[C.primary]}
            />
          }
        >
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateX: slideAnim }],
            }}
          >
            {activeTab === "dashboard" && renderDashboard()}

                        {activeTab === "history" && renderHistory()}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom navigation */}
      <View
        style={styles.bottomNav}
        onLayout={(e) => setNavWidth(e.nativeEvent.layout.width)}
      >
        {indicatorWidth > 0 && (
          <Animated.View
            style={[
              styles.navIndicatorWrap,
              {
                width: indicatorWidth,
                transform: [{ translateX: indicatorX }],
              },
            ]}
          >
            <View style={styles.navIndicator} />
          </Animated.View>
        )}

        {TABS.map((tab) => (
          <NavItem
            key={tab.id}
            tab={tab}
            selected={activeTab === tab.id}
            onPress={() => changeTab(tab.id)}
          />
        ))}
      </View>

      {/* Date picker */}
      {pickerVisible &&
        (Platform.OS === "ios" ? (
          <Modal
            transparent
            animationType="slide"
            visible={pickerVisible}
            onRequestClose={() => setPickerVisible(false)}
          >
            <View style={styles.pickerOverlay}>
              <View style={styles.pickerCard}>
                <View style={styles.pickerHeader}>
                  <Text style={styles.pickerTitle}>
                    Select {pickerTarget === "start" ? "Start" : "End"} Date
                  </Text>

                  <Pressable onPress={() => setPickerVisible(false)}>
                    <Ionicons name="close" size={24} color={C.text} />
                  </Pressable>
                </View>

                <DateTimePicker
                  value={pickerValue}
                  mode="date"
                  display="spinner"
                  minimumDate={
                    pickerTarget === "end" ? startDate || undefined : undefined
                  }
                  onChange={handleDateChange}
                />

                <PressableScale
                  style={styles.submitButton}
                  onPress={() => setPickerVisible(false)}
                >
                  <Text style={styles.submitText}>Confirm Date</Text>
                </PressableScale>
              </View>
            </View>
          </Modal>
        ) : (
          <DateTimePicker
            value={pickerValue}
            mode="date"
            display="default"
            minimumDate={
              pickerTarget === "end" ? startDate || undefined : undefined
            }
            onChange={handleDateChange}
          />
        ))}

      {/* Application details */}
      <Modal
        transparent
        visible={!!selectedLeave}
        animationType="slide"
        onRequestClose={() => setSelectedLeave(null)}
      >
        <View style={styles.sheetOverlay}>
          <View style={styles.detailCard}>
            <View style={styles.sheetHandle} />

            <View style={styles.detailHeader}>
              <Text style={styles.detailTitle}>Application Details</Text>

              <Pressable onPress={() => setSelectedLeave(null)}>
                <Ionicons name="close-circle-outline" size={26} color={C.muted} />
              </Pressable>
            </View>

            {selectedLeave && (
              <>
                <View style={styles.detailTop}>
                  <View style={styles.detailIcon}>
                    <Ionicons name="calendar" size={30} color={C.primary} />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.detailId}>{selectedLeave.code}</Text>

                    <Text style={styles.detailDays}>
                      {selectedLeave.totalDays} day(s) of leave
                    </Text>
                  </View>

                  {renderStatus(selectedLeave.status)}
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailRowLabel}>Start Date</Text>

                  <Text style={styles.detailValue}>{formatIso(selectedLeave.startDate)}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailRowLabel}>End Date</Text>

                  <Text style={styles.detailValue}>{formatIso(selectedLeave.endDate)}</Text>
                </View>

                <Text style={styles.detailLabel}>Reason</Text>

                <Text style={styles.detailReason}>{selectedLeave.reason}</Text>

                {selectedLeave.remarks ? (
                  <>
                    <Text style={styles.detailLabel}>Remarks</Text>

                    <Text style={styles.detailReason}>{selectedLeave.remarks}</Text>
                  </>
                ) : null}

                <Text style={styles.detailLabel}>Progress</Text>

                <View style={styles.timeline}>
                  {getTimeline(selectedLeave.status).map((step, i, all) => {
                    const palette =
                      step.state === "done"
                        ? { bg: C.greenBg, fg: C.green }
                        : step.state === "active"
                        ? { bg: C.orangeBg, fg: C.orange }
                        : step.state === "bad"
                        ? { bg: C.redBg, fg: C.red }
                        : { bg: C.greyBg, fg: C.grey };

                    return (
                      <FadeInUp key={step.label} delay={150 + i * 140}>
                        <View style={styles.timelineRow}>
                          <View style={styles.timelineLeft}>
                            <View
                              style={[
                                styles.timelineDot,
                                { backgroundColor: palette.bg },
                              ]}
                            >
                              <Ionicons
                                name={step.icon}
                                size={15}
                                color={palette.fg}
                              />
                            </View>

                            {i < all.length - 1 && (
                              <View style={styles.timelineLine} />
                            )}
                          </View>

                          <Text
                            style={[
                              styles.timelineLabel,
                              step.state === "todo" && { color: C.muted },
                            ]}
                          >
                            {step.label}
                          </Text>
                        </View>
                      </FadeInUp>
                    );
                  })}
                </View>

                {selectedLeave.status === "Pending" && (
                  <PressableScale
                    style={styles.dangerButton}
                    disabled={cancelling}
                    onPress={() => cancelLeave(selectedLeave.id)}
                  >
                    <Ionicons name="close-circle-outline" size={19} color={C.red} />

                    <Text style={styles.dangerText}>
                      {cancelling ? "Cancelling..." : "Cancel Request"}
                    </Text>
                  </PressableScale>
                )}

                {sheetError ? (
                  <Text style={styles.sheetError}>{sheetError}</Text>
                ) : null}
              </>
            )}

            <PressableScale
              style={styles.submitButton}
              onPress={() => setSelectedLeave(null)}
            >
              <Text style={styles.submitText}>Close</Text>
            </PressableScale>
          </View>
        </View>
      </Modal>

      {/* Success */}
      <Modal
        transparent
        visible={successVisible}
        animationType="fade"
        onRequestClose={() => setSuccessVisible(false)}
      >
        <View style={styles.successOverlay}>
          <View style={styles.successCard}>
            <View style={styles.successIconWrap}>
              <Animated.View
                style={[
                  styles.successRing,
                  {
                    opacity: pulse.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.35, 0],
                    }),
                    transform: [
                      {
                        scale: pulse.interpolate({
                          inputRange: [0, 1],
                          outputRange: [1, 1.8],
                        }),
                      },
                    ],
                  },
                ]}
              />

              <Animated.View
                style={[
                  styles.successIcon,
                  { transform: [{ scale: successScale }] },
                ]}
              >
                <Ionicons name="checkmark" size={48} color="#FFF" />
              </Animated.View>
            </View>

            <Text style={styles.successTitle}>Application Submitted!</Text>

            <Text style={styles.successSubtitle}>
              Your leave request has been submitted successfully.
            </Text>

            <View style={styles.successDetails}>
              <Text style={styles.successDetailLabel}>Application ID</Text>

              <Text style={styles.successDetailValue}>{submittedCode}</Text>

              <View style={styles.pendingInfo}>
                <Ionicons name="time-outline" size={17} color={C.orange} />

                <Text style={{ color: "#D8791D", fontWeight: "700" }}>
                  Pending Approval
                </Text>
              </View>
            </View>

            <PressableScale
              containerStyle={{ width: "100%" }}
              style={styles.submitButton}
              onPress={() => {
                setSuccessVisible(false);
                resetForm();
                changeTab("dashboard");
              }}
            >
              <Text style={styles.submitText}>Back to Dashboard</Text>
            </PressableScale>

            <Pressable
              onPress={() => {
                setSuccessVisible(false);
                resetForm();
                changeTab("history");
              }}
            >
              <Text style={styles.historyLink}>View Application History</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

/* -------------------------------------------------------------------------- */
/*  Styles                                                                    */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
  },

  scrollContent: {
    paddingHorizontal: 18,
    paddingBottom: 25,
  },

  header: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: C.text,
  },

  headerSubtitle: {
    fontSize: 12,
    color: C.muted,
    marginTop: 3,
  },

  headerIcon: {
    backgroundColor: C.light,
    padding: 11,
    borderRadius: 15,
  },

  /* Leave guide banner */
  guideBanner: {
    backgroundColor: C.primary,
    borderRadius: 26,
    padding: 18,
    marginTop: 6,
    overflow: "hidden",
  },

  guideBlobA: {
    position: "absolute",
    top: -55,
    right: -35,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: "rgba(255,255,255,0.13)",
  },

  guideBlobB: {
    position: "absolute",
    bottom: -60,
    left: -40,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(255,255,255,0.09)",
  },

  guideDeco: {
    position: "absolute",
  },

  guideTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  guideHi: {
    color: "rgba(255,255,255,0.88)",
    fontSize: 14,
    fontWeight: "700",
  },

  guideTitle: {
    color: "#FFF",
    fontSize: 25,
    fontWeight: "900",
    marginTop: 2,
  },

  guideSub: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 12,
    marginTop: 4,
  },

  guideMascot: {
    width: 62,
    height: 62,
    borderRadius: 22,
    backgroundColor: "#FFB020",
    borderWidth: 3,
    borderColor: "#FFF",
    alignItems: "center",
    justifyContent: "center",
  },

  guideSteps: {
    flexDirection: "row",
    gap: 8,
    marginTop: 16,
  },

  guideStepTile: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 18,
    paddingTop: 16,
    paddingBottom: 11,
    paddingHorizontal: 2,
  },

  guideStepNum: {
    position: "absolute",
    top: 5,
    left: 9,
    color: "rgba(255,255,255,0.85)",
    fontSize: 10,
    fontWeight: "900",
  },

  guideStepIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },

  guideStepLabel: {
    color: "#FFF",
    fontSize: 11,
    fontWeight: "800",
    marginTop: 8,
    textAlign: "center",
  },

  guideFacts: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14,
  },

  guideFact: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FFF",
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },

  guideFactText: {
    color: C.dark,
    fontSize: 11,
    fontWeight: "800",
  },

  /* Balance */
  balanceCard: {
    backgroundColor: C.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    padding: 14,
    marginTop: 16,
  },

  balanceTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  balanceIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: C.light,
    alignItems: "center",
    justifyContent: "center",
  },

  balanceTitle: {
    color: C.text,
    fontSize: 14,
    fontWeight: "800",
  },

  balanceSub: {
    color: C.muted,
    fontSize: 11,
    marginTop: 3,
  },

  balanceValue: {
    color: C.dark,
    fontSize: 26,
    fontWeight: "900",
  },

  balanceUnit: {
    color: C.muted,
    fontSize: 11,
    marginLeft: -4,
    alignSelf: "flex-end",
    marginBottom: 4,
  },

  balanceTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: C.light,
    overflow: "hidden",
    marginTop: 12,
  },

  balanceFill: {
    height: "100%",
    borderRadius: 4,
  },

  /* Loading and errors */
  loadingBox: {
    alignItems: "center",
    padding: 35,
    gap: 12,
  },

  loadingText: {
    color: C.muted,
    fontSize: 12,
  },

  errorState: {
    alignItems: "center",
    padding: 30,
    backgroundColor: C.card,
    borderRadius: 18,
    gap: 10,
  },

  errorStateText: {
    color: C.text,
    fontSize: 13,
    textAlign: "center",
  },

  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: C.primary,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 11,
    marginTop: 6,
  },

  retryText: {
    color: "#FFF",
    fontSize: 13,
    fontWeight: "800",
  },

  sheetError: {
    color: C.red,
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 10,
  },

  /* Stats */
  statsContainer: {
    flexDirection: "row",
    gap: 9,
    marginVertical: 16,
  },

  statCard: {
    backgroundColor: C.card,
    borderRadius: 17,
    alignItems: "center",
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: C.border,
  },

  statIcon: {
    width: 39,
    height: 39,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },

  statLabel: {
    color: C.muted,
    fontSize: 10,
    fontWeight: "600",
  },

  statValue: {
    color: C.text,
    fontSize: 22,
    fontWeight: "800",
    marginTop: 5,
  },

  applyButton: {
    backgroundColor: C.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 17,
    borderRadius: 18,
    marginBottom: 6,
  },

  applyButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "800",
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 17,
    marginBottom: 13,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: C.text,
  },

  viewAll: {
    color: C.dark,
    fontSize: 13,
    fontWeight: "700",
  },

  /* Leave card */
  leaveCard: {
    backgroundColor: C.card,
    borderRadius: 17,
    padding: 12,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    borderWidth: 1,
    borderColor: C.border,
    borderLeftWidth: 4,
  },

  leaveIcon: {
    height: 43,
    width: 43,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },

  leaveDate: {
    color: C.text,
    fontSize: 12,
    fontWeight: "800",
  },

  leaveSub: {
    color: C.muted,
    fontSize: 11,
    marginTop: 4,
  },

  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  statusText: {
    fontSize: 10,
    fontWeight: "800",
  },

  /* Apply form */
  formTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    marginTop: 12,
    marginBottom: 16,
  },

  formTitleIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: C.light,
    alignItems: "center",
    justifyContent: "center",
  },

  formHeading: {
    fontSize: 23,
    color: C.dark,
    fontWeight: "900",
  },

  formSubtitle: {
    color: C.muted,
    fontSize: 13,
    marginTop: 3,
  },

  fieldHeading: {
    fontSize: 15,
    color: C.text,
    fontWeight: "800",
    marginTop: 22,
    marginBottom: 11,
  },

  dateRow: {
    flexDirection: "row",
    gap: 9,
  },

  dateField: {
    backgroundColor: C.card,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: C.border,
    padding: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    minHeight: 76,
  },

  dateFieldSelected: {
    borderColor: C.primary,
    backgroundColor: "#F0FAF6",
  },

  dateIcon: {
    backgroundColor: C.light,
    padding: 7,
    borderRadius: 10,
  },

  dateLabel: {
    fontSize: 10,
    color: C.muted,
    marginBottom: 5,
  },

  dateValue: {
    fontSize: 11,
    fontWeight: "800",
    color: C.text,
  },

  durationCard: {
    backgroundColor: C.light,
    borderRadius: 16,
    marginTop: 15,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
  },

  durationIcon: {
    backgroundColor: "#C8EDE2",
    padding: 10,
    borderRadius: 15,
  },

  durationTitle: {
    color: C.text,
    fontWeight: "700",
    fontSize: 13,
  },

  durationValue: {
    color: C.dark,
    fontWeight: "900",
    fontSize: 20,
    marginTop: 4,
  },

  durationHint: {
    color: C.muted,
    fontSize: 10,
    marginTop: 4,
  },

  reasonHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },

  required: {
    color: C.red,
    fontSize: 17,
    marginTop: 7,
  },

  chipRow: {
    gap: 8,
    paddingBottom: 12,
  },

  reasonChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 20,
  },

  reasonChipSelected: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },

  reasonChipText: {
    color: C.text,
    fontSize: 12,
    fontWeight: "700",
  },

  reasonChipTextSelected: {
    color: "#FFF",
  },

  reasonInput: {
    backgroundColor: C.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    height: 125,
    padding: 15,
    color: C.text,
    fontSize: 14,
  },

  reasonFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 7,
  },

  reasonHint: {
    fontSize: 11,
    color: C.muted,
  },

  characterCount: {
    fontSize: 11,
    color: C.muted,
  },

  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: C.redBg,
    borderRadius: 12,
    padding: 12,
    marginTop: 14,
  },

  errorText: {
    flex: 1,
    color: C.red,
    fontSize: 12,
    fontWeight: "700",
  },

  submitButton: {
    backgroundColor: C.primary,
    borderRadius: 16,
    padding: 17,
    marginTop: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  submitText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "800",
  },

  cancelButton: {
    alignItems: "center",
    padding: 14,
  },

  cancelText: {
    color: C.muted,
    fontWeight: "700",
  },

  /* Bottom nav */
  bottomNav: {
    flexDirection: "row",
    backgroundColor: C.card,
    borderTopWidth: 1,
    borderColor: C.border,
    paddingTop: 10,
    paddingBottom: 8,
  },

  navIndicatorWrap: {
    position: "absolute",
    top: 0,
    left: 0,
    alignItems: "center",
  },

  navIndicator: {
    width: 32,
    height: 4,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    backgroundColor: C.primary,
  },

  navItem: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },

  navLabel: {
    fontSize: 11,
    color: C.muted,
  },

  navLabelActive: {
    color: C.primary,
    fontWeight: "700",
  },

  /* History */
  historyBanner: {
    backgroundColor: C.light,
    padding: 18,
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    marginTop: 15,
  },

  historyBannerIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: "#C8EDE2",
    alignItems: "center",
    justifyContent: "center",
  },

  bannerTitle: {
    color: C.dark,
    fontSize: 16,
    fontWeight: "800",
  },

  bannerSubtitle: {
    color: C.muted,
    fontSize: 11,
    marginTop: 5,
  },

  historyCount: {
    color: C.primary,
    fontSize: 12,
    fontWeight: "700",
  },

  emptyState: {
    alignItems: "center",
    padding: 35,
    backgroundColor: C.card,
    borderRadius: 18,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: C.text,
    marginTop: 12,
  },

  emptyText: {
    fontSize: 12,
    color: C.muted,
    marginTop: 5,
    textAlign: "center",
  },

  /* Success modal */
  successOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
    padding: 22,
  },

  successCard: {
    backgroundColor: C.background,
    width: "100%",
    borderRadius: 25,
    padding: 25,
    alignItems: "center",
  },

  successIconWrap: {
    width: 85,
    height: 85,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  successRing: {
    position: "absolute",
    width: 85,
    height: 85,
    borderRadius: 43,
    backgroundColor: C.primary,
  },

  successIcon: {
    backgroundColor: C.primary,
    width: 85,
    height: 85,
    borderRadius: 43,
    alignItems: "center",
    justifyContent: "center",
  },

  successTitle: {
    fontSize: 21,
    color: C.dark,
    fontWeight: "900",
    textAlign: "center",
  },

  successSubtitle: {
    color: C.muted,
    textAlign: "center",
    fontSize: 13,
    marginTop: 9,
    lineHeight: 20,
  },

  successDetails: {
    backgroundColor: C.light,
    borderRadius: 16,
    padding: 17,
    width: "100%",
    marginTop: 22,
  },

  successDetailLabel: {
    color: C.muted,
    fontSize: 11,
  },

  successDetailValue: {
    color: C.text,
    fontSize: 15,
    fontWeight: "800",
    marginTop: 5,
  },

  pendingInfo: {
    flexDirection: "row",
    gap: 7,
    alignItems: "center",
    marginTop: 13,
  },

  historyLink: {
    color: C.dark,
    fontWeight: "700",
    marginTop: 17,
    fontSize: 13,
  },

  /* Date picker */
  pickerOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },

  pickerCard: {
    backgroundColor: C.background,
    padding: 20,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
  },

  pickerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  pickerTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: C.text,
  },

  /* Detail sheet */
  sheetOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },

  sheetHandle: {
    width: 42,
    height: 5,
    borderRadius: 3,
    backgroundColor: C.border,
    alignSelf: "center",
    marginBottom: 14,
  },

  detailCard: {
    backgroundColor: C.background,
    width: "100%",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 23,
    paddingBottom: 30,
  },

  detailHeader: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  detailTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: C.text,
  },

  detailTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 18,
  },

  detailIcon: {
    backgroundColor: C.light,
    width: 58,
    height: 58,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },

  detailId: {
    fontSize: 15,
    color: C.dark,
    fontWeight: "800",
  },

  detailDays: {
    fontSize: 12,
    color: C.muted,
    marginTop: 4,
  },

  detailRow: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderColor: C.border,
    marginTop: 5,
  },

  detailRowLabel: {
    color: C.muted,
    fontSize: 12,
  },

  detailLabel: {
    color: C.muted,
    fontSize: 12,
    marginTop: 16,
    alignSelf: "flex-start",
  },

  detailValue: {
    color: C.text,
    fontSize: 12,
    fontWeight: "700",
  },

  detailReason: {
    width: "100%",
    backgroundColor: C.light,
    padding: 13,
    borderRadius: 12,
    marginTop: 9,
    color: C.text,
    fontSize: 13,
  },

  timeline: {
    marginTop: 12,
  },

  timelineRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },

  timelineLeft: {
    alignItems: "center",
  },

  timelineDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },

  timelineLine: {
    width: 2,
    height: 18,
    backgroundColor: C.border,
    marginVertical: 2,
  },

  timelineLabel: {
    color: C.text,
    fontSize: 13,
    fontWeight: "700",
    marginTop: 6,
  },

  dangerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: C.redBg,
    borderRadius: 16,
    padding: 15,
    marginTop: 18,
  },

  dangerText: {
    color: C.red,
    fontSize: 14,
    fontWeight: "800",
  },
});