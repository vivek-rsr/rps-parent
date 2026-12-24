import ApiService from "@/services/ApiService";
import { CONFIG } from "@/utils/config";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// ── Theme ──────────────────────────────────────────────────────────────────

const THEME = {
  maroon: "#7A1C1C",
  maroonDark: "#5C1010",
  orange: "#F28C28",
  cream: "#FFF5EA",
  card: "#FFFAF5",
  border: "#EFE3D6",
  textDark: "#3A1414",
  textMuted: "#7B6B66",
};

const SUBMIT_COLORS: [string, string] = ["#8E2A2A", "#641313"];
const DISABLED_COLORS: [string, string] = ["#D9C7C0", "#CDB8B0"];

const HEADER_HEIGHT = 190;

// ── Constants ──────────────────────────────────────────────────────────────

const STATUS_BG: Record<string, string> = {
  pending: "#E7F3E0",
  assigned: "#DBEAFE",
  resolved: "#D5F0EE",
  rejected: "#FEE2E2",
};

const STATUS_TEXT: Record<string, string> = {
  pending: "#2F7D32",
  assigned: "#1E3A8A",
  resolved: "#0F766E",
  rejected: "#991B1B",
};

const CATEGORY_COLORS = [
  "#6B4FA0",
  "#cc6540",
  "#4DB6AC",
  "#9575CD",
  "#F06292",
  "#4FC3F7",
];

const MAX_DESCRIPTION_LENGTH = 500;
const HISTORY_PREVIEW_COUNT = 3;

// ── Notes shown in the info card ───────────────────────────────────────────

const FEEDBACK_NOTES = [
  {
    icon: "format-list-checks",
    color: "#cc6540",
    title: "Pick the right category",
    text: "Choose the type and subcategory that match your feedback.",
  },
  {
    icon: "text-box-check-outline",
    color: "#4DB6AC",
    title: "Be specific and factual",
    text: "Share clear details and avoid personal remarks about individuals.",
  },
  {
    icon: "gesture-tap-hold",
    color: "#9575CD",
    title: "Pending feedback can be removed",
    text: "Long-press a pending card in your history to delete it.",
  },
  {
    icon: "message-reply-text-outline",
    color: "#4FC3F7",
    title: "Track the reply",
    text: "Tap a card to expand it. Responses appear under View Response.",
  },
];

// ── Hardcoded Feedback Categories ──────────────────────────────────────────

const FEEDBACK_CATEGORIES = [
  { id: 1, category_name: "Academic" },
  { id: 2, category_name: "Infrastructure" },
  { id: 3, category_name: "Hostel" },
  { id: 4, category_name: "Transport" },
  { id: 5, category_name: "Library" },
  { id: 6, category_name: "Fees" },
  { id: 7, category_name: "Other" },
];

// ── Hardcoded Subcategories ────────────────────────────────────────────────

const SUBCATEGORIES_BY_CATEGORY: Record<string, string[]> = {
  Academic: [
    "Faculty Related",
    "Teaching Quality",
    "Class Scheduling",
    "Examination",
    "Internal Marks",
    "Attendance",
    "Study Material",
    "Other Academic Issue",
  ],

  Infrastructure: [
    "Classroom Facilities",
    "Laboratory Equipment",
    "Electricity",
    "Drinking Water",
    "Washroom",
    "Wi-Fi / Internet",
    "Furniture",
    "Other Infrastructure Issue",
  ],

  Hostel: [
    "Room Allocation",
    "Room Maintenance",
    "Food Quality",
    "Drinking Water",
    "Cleanliness",
    "Electricity",
    "Security",
    "Other Hostel Issue",
  ],

  Transport: [
    "Bus Timing",
    "Bus Route",
    "Driver Behaviour",
    "Vehicle Condition",
    "Transport Fees",
    "Other Transport Issue",
  ],

  Library: [
    "Book Availability",
    "Book Issue / Return",
    "Library Timing",
    "Library Facilities",
    "Staff Behaviour",
    "Other Library Issue",
  ],

  Fees: [
    "Fee Payment",
    "Excess Fee Charged",
    "Scholarship",
    "Refund",
    "Payment Receipt",
    "Other Fee Related Issue",
  ],

  Other: [
    "Administration",
    "Student Support",
    "Staff Behaviour",
    "Campus Facilities",
    "General Enquiry",
    "Other",
  ],
};

// ── Helper Functions ───────────────────────────────────────────────────────

const getCategoryColor = (name: string): string => {
  let hash = 0;

  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  return CATEGORY_COLORS[Math.abs(hash) % CATEGORY_COLORS.length];
};

const getCategoryIcon = (categoryName: string): any => {
  const iconMap: Record<string, string> = {
    Academic: "school",
    Infrastructure: "office-building",
    Hostel: "bed",
    Transport: "bus",
    Library: "book-open-variant",
    Fees: "cash-multiple",
    Other: "dots-horizontal",
  };

  return iconMap[categoryName] || "alert-circle";
};

const formatDate = (isoDate: string) => {
  const date = new Date(isoDate);
  const day = String(date.getDate()).padStart(2, "0");
  const month = date.toLocaleString("en-US", { month: "short" });

  return `${day} ${month} ${date.getFullYear()}`;
};

// ── Small decorative tick (orange sparkle mark) ────────────────────────────

const Tick = ({ style }: { style: any }) => (
  <View
    style={[
      {
        position: "absolute",
        width: 12,
        height: 3.5,
        borderRadius: 2,
        backgroundColor: THEME.orange,
      },
      style,
    ]}
  />
);

// ── Header ─────────────────────────────────────────────────────────────────

const FeedbackHeader = () => {
  const { width } = useWindowDimensions();
  const CIRCLE = 900;
  const left = (width - CIRCLE) / 2;

  return (
    <View style={{ height: HEADER_HEIGHT, overflow: "hidden" }}>
      {/* Soft peach wave */}
      <View
        style={{
          position: "absolute",
          width: CIRCLE,
          height: CIRCLE,
          borderRadius: CIRCLE / 2,
          left,
          top: HEADER_HEIGHT - 74,
          backgroundColor: "#FBD3A8",
          opacity: 0.6,
        }}
      />
      {/* Orange swoosh */}
      <View
        style={{
          position: "absolute",
          width: CIRCLE,
          height: CIRCLE,
          borderRadius: CIRCLE / 2,
          left,
          top: HEADER_HEIGHT - 54,
          backgroundColor: THEME.orange,
        }}
      />
      {/* Cream cover */}
      <View
        style={{
          position: "absolute",
          width: CIRCLE,
          height: CIRCLE,
          borderRadius: CIRCLE / 2,
          left,
          top: HEADER_HEIGHT - 46,
          backgroundColor: THEME.cream,
        }}
      />

      {/* Campus illustration (icons) */}
      <MaterialCommunityIcons
        name="office-building"
        size={96}
        color="#D9B99B"
        style={{ position: "absolute", right: 12, top: 60, opacity: 0.55 }}
      />
      <MaterialCommunityIcons
        name="tree"
        size={44}
        color="#9DBF8A"
        style={{ position: "absolute", right: 100, top: 98, opacity: 0.75 }}
      />
      <MaterialCommunityIcons
        name="tree"
        size={34}
        color="#9DBF8A"
        style={{ position: "absolute", right: -4, top: 112, opacity: 0.75 }}
      />

      {/* Back button */}
      <TouchableOpacity
        onPress={() => router.back()}
        activeOpacity={0.8}
        style={{
          position: "absolute",
          left: 16,
          top: 10,
          width: 42,
          height: 42,
          borderRadius: 14,
          backgroundColor: "#FFFFFF",
          alignItems: "center",
          justifyContent: "center",
          elevation: 3,
          shadowColor: THEME.maroon,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.12,
          shadowRadius: 6,
        }}
      >
        <MaterialCommunityIcons
          name="chevron-left"
          size={26}
          color={THEME.maroon}
        />
      </TouchableOpacity>

      {/* Title + subtitle */}
      <View style={{ position: "absolute", left: 74, top: 8, right: 84 }}>
        <Text
          style={{
            fontSize: 24,
            fontWeight: "800",
            color: THEME.maroon,
            letterSpacing: -0.3,
          }}
          numberOfLines={1}
        >
          Feedback Portal
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 2 }}>
          <Text style={{ fontSize: 12, color: THEME.textMuted }} numberOfLines={1}>
            Your feedback helps us improve
          </Text>
          <MaterialCommunityIcons
            name="heart"
            size={14}
            color="#C62828"
            style={{ marginLeft: 4 }}
          />
        </View>
      </View>

      {/* Logo */}
      <View
        style={{
          position: "absolute",
          right: 16,
          top: 10,
          width: 56,
          height: 42,
          borderRadius: 12,
          backgroundColor: "#FFFFFF",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          elevation: 2,
        }}
      >
        {/* <Image
          source={{ uri: CONFIG.LOGO_URI }}
          style={{ width: 48, height: 34 }}
          resizeMode="contain"
        /> */}
      </View>

      {/* Clipboard illustration */}
      {/* <Tick style={{ left: 18, top: 62, transform: [{ rotate: "-35deg" }] }} />
      <Tick style={{ left: 52, top: 52, transform: [{ rotate: "-70deg" }] }} /> */}

      <View
        style={{
          position: "absolute",
          left: 22,
          top: 74,
          transform: [{ rotate: "-8deg" }],
        }}
      >
        <View
          style={{
            width: 66,
            height: 84,
            borderRadius: 14,
            backgroundColor: "#FFFFFF",
            borderWidth: 3,
            borderColor: "#9B3B2E",
            alignItems: "center",
            justifyContent: "center",
            elevation: 3,
          }}
        >
          <MaterialCommunityIcons
            name="clipboard-list-outline"
            size={38}
            color={THEME.maroon}
          />
        </View>
        Clip
        <View
          style={{
            position: "absolute",
            top: -7,
            left: 20,
            width: 26,
            height: 13,
            borderRadius: 5,
            backgroundColor: "#5C2A22",
          }}
        />
        Pencil
        <MaterialCommunityIcons
          name="pencil"
          size={32}
          color="#C0392B"
          style={{
            position: "absolute",
            right: -16,
            bottom: 2,
            transform: [{ rotate: "10deg" }],
          }}
        />
      </View>
{/* 
      Star bubble
      <View
        style={{
          position: "absolute",
          left: 96,
          top: 98,
          width: 42,
          height: 42,
          borderRadius: 21,
          backgroundColor: THEME.orange,
          alignItems: "center",
          justifyContent: "center",
          elevation: 3,
          transform: [{ rotate: "-6deg" }],
        }}
      >
        <MaterialCommunityIcons name="star" size={22} color="#FFFFFF" />
      </View> */}
    </View>
  );
};

// ── Notes Card ─────────────────────────────────────────────────────────────

const NotesCard = ({ onClose }: { onClose: () => void }) => (
  <View
    style={{
      backgroundColor: "#FFF3E3",
      borderRadius: 18,
      borderWidth: 1,
      borderColor: "#F3DEC6",
      marginBottom: 18,
      overflow: "hidden",
    }}
  >
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 14,
        paddingTop: 14,
        paddingBottom: 10,
      }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 14,
          backgroundColor: THEME.maroon,
          alignItems: "center",
          justifyContent: "center",
          marginRight: 12,
        }}
      >
        <MaterialCommunityIcons
          name="lightbulb-on-outline"
          size={22}
          color="#FFFFFF"
        />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 15, fontWeight: "800", color: THEME.textDark }}>
          Before you submit
        </Text>
        <Text style={{ fontSize: 12, color: THEME.textMuted, marginTop: 1 }}>
          {FEEDBACK_NOTES.length} quick tips for useful feedback
        </Text>
      </View>

      <TouchableOpacity
        onPress={onClose}
        hitSlop={10}
        style={{
          width: 30,
          height: 30,
          borderRadius: 15,
          backgroundColor: "rgba(255,255,255,0.9)",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <MaterialCommunityIcons name="close" size={17} color="#9CA3AF" />
      </TouchableOpacity>
    </View>

    <View style={{ paddingHorizontal: 14, paddingBottom: 6 }}>
      {FEEDBACK_NOTES.map((tip, index) => (
        <View
          key={tip.title}
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            paddingVertical: 10,
            borderTopWidth: 1,
            borderTopColor: "#F3DEC6",
          }}
        >
          <View
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              backgroundColor: tip.color + "22",
              alignItems: "center",
              justifyContent: "center",
              marginRight: 12,
            }}
          >
            <MaterialCommunityIcons
              name={tip.icon as any}
              size={20}
              color={tip.color}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: THEME.textDark }}>
              {tip.title}
            </Text>
            <Text
              style={{
                fontSize: 12,
                lineHeight: 18,
                color: THEME.textMuted,
                marginTop: 2,
              }}
            >
              {tip.text}
            </Text>
          </View>
        </View>
      ))}
    </View>
  </View>
);

// ── Numbered Step Label ────────────────────────────────────────────────────

const StepLabel = ({ step, text }: { step: number; text: string }) => (
  <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 10 }}>
    <View
      style={{
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: THEME.orange,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 10,
      }}
    >
      <Text style={{ fontSize: 12, fontWeight: "800", color: "#FFFFFF" }}>
        {step}
      </Text>
    </View>

    <Text style={{ fontSize: 16, fontWeight: "800", color: THEME.textDark }}>
      {text}
      <Text style={{ color: "#D32F2F" }}> *</Text>
    </Text>
  </View>
);

// ── Type Chip ──────────────────────────────────────────────────────────────

const TypeChip = ({
  name,
  selected,
  onPress,
}: {
  name: string;
  selected: boolean;
  onPress: () => void;
}) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.8}
    style={{
      width: 96,
      height: 86,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: selected ? "#FDE8D0" : "#FBF4EC",
      borderWidth: selected ? 1.5 : 1,
      borderColor: selected ? THEME.orange : THEME.border,
      elevation: selected ? 3 : 1,
      shadowColor: selected ? THEME.orange : "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: selected ? 0.25 : 0.05,
      shadowRadius: 6,
    }}
  >
    {selected && (
      <View
        style={{
          position: "absolute",
          top: -7,
          right: -6,
          width: 22,
          height: 22,
          borderRadius: 11,
          backgroundColor: THEME.orange,
          alignItems: "center",
          justifyContent: "center",
          borderWidth: 2,
          borderColor: "#FFFFFF",
        }}
      >
        <MaterialCommunityIcons name="check" size={13} color="#FFFFFF" />
      </View>
    )}

    <MaterialCommunityIcons
      name={getCategoryIcon(name)}
      size={28}
      color={selected ? THEME.maroon : "#5B4B47"}
    />

    <Text
      numberOfLines={1}
      style={{
        marginTop: 6,
        fontSize: 12.5,
        fontWeight: "600",
        color: selected ? THEME.maroon : "#4A3B37",
        paddingHorizontal: 4,
      }}
    >
      {name}
    </Text>
  </TouchableOpacity>
);

// ── Component ──────────────────────────────────────────────────────────────

export default function FeedbackPortal() {
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(
    null
  );

  const [description, setDescription] = useState("");
  const [feedbacks, setFeedbacks] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);

  const [subcategoryDropdownVisible, setSubcategoryDropdownVisible] =
    useState(false);

  const [notesVisible, setNotesVisible] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [showAllHistory, setShowAllHistory] = useState(false);

  const [successInfo, setSuccessInfo] = useState<{
    feedbackId: string;
    category: string;
    subcategory: string;
  } | null>(null);

  // Get subcategories according to selected category
  const availableSubcategories = selectedType
    ? SUBCATEGORIES_BY_CATEGORY[selectedType] || []
    : [];

  const canSubmit =
    !!selectedType && !!selectedSubcategory && !!description.trim() && !submitting;

  const visibleFeedbacks = showAllHistory
    ? feedbacks
    : feedbacks.slice(0, HISTORY_PREVIEW_COUNT);

  // ── Fetch Feedbacks ─────────────────────────────────────────────────────

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const fetchFeedbacks = async () => {
    try {
      setLoading(true);

      const response = await ApiService.getFeedbacks();

      setFeedbacks(response.data.feedbacks || []);
    } catch {
      Alert.alert("Error", "Failed to load feedback");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchFeedbacks();
  };

  // ── Select type chip ────────────────────────────────────────────────────

  const handleSelectType = (name: string) => {
    if (selectedType !== name) {
      setSelectedType(name);
      setSelectedSubcategory(null);
    }

    // Open the subcategory popup right after choosing a type
    setSubcategoryDropdownVisible(true);
  };

  // ── Submit Feedback ─────────────────────────────────────────────────────

  const handleSubmitFeedback = async () => {
    if (!selectedType) {
      Alert.alert("Error", "Please select a feedback type");
      return;
    }

    if (!selectedSubcategory) {
      Alert.alert("Error", "Please select a feedback subcategory");
      return;
    }

    if (!description.trim()) {
      Alert.alert("Error", "Please describe your feedback");
      return;
    }

    try {
      setSubmitting(true);

      const response = await ApiService.createFeedback(
        selectedType,
        description.trim(),
        selectedSubcategory
      );

      setSuccessInfo({
        feedbackId: response?.data?.feedback_id ?? "",
        category: selectedType,
        subcategory: selectedSubcategory,
      });

      setSelectedType(null);
      setSelectedSubcategory(null);
      setDescription("");
      fetchFeedbacks();
    } catch (error: any) {
      Alert.alert("Error", `${error}`);
    } finally {
      setSubmitting(false);
    }
  };

  // ── Delete Feedback ─────────────────────────────────────────────────────

  const handleDeleteFeedback = async (
    feedbackId: number,
    feedback_id: string
  ) => {
    Alert.alert(
      "Delete Feedback",
      `Are you sure you want to delete feedback #${feedback_id}?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              setDeleting(feedbackId);

              const response = await ApiService.deleteFeedback(feedbackId);

              Alert.alert(
                "Success",
                response.message || "Feedback deleted successfully"
              );

              fetchFeedbacks();
            } catch {
              Alert.alert(
                "Error",
                "Failed to delete feedback. Please try again."
              );
            } finally {
              setDeleting(null);
            }
          },
        },
      ]
    );
  };

  const handleLongPress = (feedback: any) => {
    if (feedback.can_delete) {
      handleDeleteFeedback(feedback.id, feedback.feedback_id);
    } else {
      Alert.alert(
        "Cannot Delete",
        "This feedback cannot be deleted as it is being processed."
      );
    }
  };

  // ── Render ──────────────────────────────────────────────────────────────

  return (
    <LinearGradient
      colors={["#FDE6D3", "#FFF5EA", "#FFF5EA"]}
      locations={[0, 0.3, 1]}
      style={{ flex: 1 }}
    >
      <SafeAreaView style={{ flex: 1 }}>
        <StatusBar barStyle="dark-content" backgroundColor="#FDE6D3" />

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingBottom: 36 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[THEME.orange]}
                tintColor={THEME.orange}
              />
            }
          >
            <FeedbackHeader />

            {/* ── Submit New Feedback ──────────────────────────────────── */}

            <View style={{ paddingHorizontal: 16, marginTop: -24 }}>
              {/* Tab label row */}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "flex-end",
                  justifyContent: "space-between",
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    backgroundColor: THEME.maroon,
                    paddingHorizontal: 18,
                    paddingVertical: 12,
                    borderTopLeftRadius: 22,
                    borderTopRightRadius: 30,
                  }}
                >
                  <MaterialCommunityIcons
                    name="message-text"
                    size={24}
                    color="#FFFFFF"
                  />
                  <Text
                    style={{
                      marginLeft: 10,
                      fontSize: 17,
                      fontWeight: "800",
                      color: "#FFFFFF",
                    }}
                  >
                    Submit New Feedback
                  </Text>
                </View>

                {/* Tips toggle */}
                <TouchableOpacity
                  onPress={() => setNotesVisible((v) => !v)}
                  activeOpacity={0.8}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 19,
                    backgroundColor: notesVisible ? THEME.maroon : "#FFFFFF",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 6,
                    elevation: 2,
                  }}
                >
                  <MaterialCommunityIcons
                    name={notesVisible ? "lightbulb-on" : "lightbulb-on-outline"}
                    size={20}
                    color={notesVisible ? "#FFFFFF" : THEME.maroon}
                  />
                </TouchableOpacity>
              </View>

              {/* Form card */}
              <View
                style={{
                  backgroundColor: THEME.card,
                  borderRadius: 24,
                  borderTopLeftRadius: 0,
                  padding: 16,
                  elevation: 4,
                  shadowColor: THEME.maroon,
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.1,
                  shadowRadius: 10,
                }}
              >
                {notesVisible && (
                  <NotesCard onClose={() => setNotesVisible(false)} />
                )}

                {/* ── Step 1: Type chips ─────────────────────────────── */}

                <StepLabel step={1} text="Select Feedback Type" />

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={{ marginBottom: 18 }}
                  contentContainerStyle={{
                    paddingTop: 8,
                    paddingBottom: 6,
                    paddingRight: 10,
                    gap: 10,
                  }}
                >
                  {FEEDBACK_CATEGORIES.map((item) => (
                    <TypeChip
                      key={item.id}
                      name={item.category_name}
                      selected={selectedType === item.category_name}
                      onPress={() => handleSelectType(item.category_name)}
                    />
                  ))}
                </ScrollView>

                {/* ── Step 2: Subcategory ────────────────────────────── */}

                <StepLabel step={2} text="Select Subcategory" />

                <TouchableOpacity
                  onPress={() => {
                    if (!selectedType) {
                      Alert.alert(
                        "Select Category",
                        "Please select a feedback type first."
                      );
                      return;
                    }

                    setSubcategoryDropdownVisible(true);
                  }}
                  activeOpacity={0.8}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    backgroundColor: "#FFFFFF",
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor: selectedSubcategory ? THEME.orange : THEME.border,
                    paddingHorizontal: 12,
                    paddingVertical: 12,
                    marginBottom: 18,
                    opacity: selectedType ? 1 : 0.7,
                    elevation: 1,
                  }}
                >
                  <View
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 12,
                      backgroundColor: selectedSubcategory ? "#FDE8D0" : "#F1ECE8",
                      alignItems: "center",
                      justifyContent: "center",
                      marginRight: 12,
                    }}
                  >
                    <MaterialCommunityIcons
                      name="view-grid"
                      size={20}
                      color={selectedSubcategory ? THEME.maroon : "#5B4B47"}
                    />
                  </View>

                  <Text
                    numberOfLines={1}
                    style={{
                      flex: 1,
                      fontSize: 14,
                      fontWeight: selectedSubcategory ? "600" : "400",
                      color: selectedSubcategory ? THEME.textDark : "#9C8F8A",
                    }}
                  >
                    {selectedSubcategory || "Choose a subcategory"}
                  </Text>

                  <MaterialCommunityIcons
                    name={
                      subcategoryDropdownVisible ? "chevron-up" : "chevron-down"
                    }
                    size={24}
                    color={THEME.textDark}
                  />
                </TouchableOpacity>

                {/* ── Step 3: Description ────────────────────────────── */}

                <StepLabel step={3} text="Describe Your Feedback" />

                <View
                  style={{
                    backgroundColor: "#FFFFFF",
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor: description.trim() ? THEME.orange : THEME.border,
                    padding: 12,
                    marginBottom: 22,
                    elevation: 1,
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
                    <View
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 11,
                        backgroundColor: "#F1ECE8",
                        alignItems: "center",
                        justifyContent: "center",
                        marginRight: 10,
                      }}
                    >
                      <MaterialCommunityIcons
                        name="pencil"
                        size={17}
                        color="#5B4B47"
                      />
                    </View>

                    <TextInput
                      style={{
                        flex: 1,
                        minHeight: 92,
                        fontSize: 14,
                        color: THEME.textDark,
                        paddingTop: 6,
                        paddingBottom: 0,
                      }}
                      placeholder="Please provide detailed information about your feedback..."
                      placeholderTextColor="#9C8F8A"
                      multiline
                      numberOfLines={5}
                      maxLength={MAX_DESCRIPTION_LENGTH}
                      value={description}
                      onChangeText={setDescription}
                      textAlignVertical="top"
                    />
                  </View>

                  <Text
                    style={{
                      textAlign: "right",
                      fontSize: 12,
                      color: "#9C8F8A",
                      marginTop: 4,
                    }}
                  >
                    {description.length} / {MAX_DESCRIPTION_LENGTH}
                  </Text>
                </View>

                {/* ── Submit Button ──────────────────────────────────── */}

                <View>
                  <Tick style={{ right: -2, top: -12, transform: [{ rotate: "-60deg" }] }} />
                  <Tick style={{ right: 10, top: -18, transform: [{ rotate: "-20deg" }] }} />

                  <TouchableOpacity
                    onPress={handleSubmitFeedback}
                    disabled={!canSubmit}
                    activeOpacity={0.85}
                    style={{
                      borderRadius: 999,
                      overflow: "hidden",
                      elevation: canSubmit ? 5 : 0,
                      shadowColor: THEME.maroonDark,
                      shadowOffset: { width: 0, height: 4 },
                      shadowOpacity: canSubmit ? 0.3 : 0,
                      shadowRadius: 8,
                    }}
                  >
                    <LinearGradient
                      colors={canSubmit ? SUBMIT_COLORS : DISABLED_COLORS}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={{
                        paddingVertical: 16,
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 10,
                      }}
                    >
                      {submitting ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <>
                          <MaterialCommunityIcons
                            name="send"
                            size={22}
                            color="#FFFFFF"
                          />
                          <Text
                            style={{
                              fontSize: 17,
                              fontWeight: "800",
                              color: "#FFFFFF",
                            }}
                          >
                            Submit Feedback
                          </Text>
                        </>
                      )}
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* ── Feedback History ─────────────────────────────────────── */}

            <View
              style={{
                marginHorizontal: 16,
                marginTop: 22,
                backgroundColor: THEME.card,
                borderRadius: 24,
                padding: 16,
                elevation: 3,
                shadowColor: THEME.maroon,
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.08,
                shadowRadius: 8,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 14,
                }}
              >
                <MaterialCommunityIcons
                  name="history"
                  size={36}
                  color={THEME.maroon}
                />

                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: "800",
                      color: THEME.textDark,
                    }}
                  >
                    Feedback History
                  </Text>
                  <Text
                    style={{ fontSize: 12, color: THEME.textMuted, marginTop: 1 }}
                    numberOfLines={1}
                  >
                    Your previous feedback submissions
                  </Text>
                </View>

                {feedbacks.length > HISTORY_PREVIEW_COUNT && (
                  <TouchableOpacity
                    onPress={() => setShowAllHistory((v) => !v)}
                    activeOpacity={0.8}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      backgroundColor: "#FBE3C8",
                      paddingHorizontal: 14,
                      paddingVertical: 9,
                      borderRadius: 16,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: "700",
                        color: THEME.maroon,
                      }}
                    >
                      {showAllHistory ? "Show Less" : "View All"}
                    </Text>
                    <MaterialCommunityIcons
                      name={showAllHistory ? "arrow-up" : "arrow-right"}
                      size={16}
                      color={THEME.maroon}
                      style={{ marginLeft: 4 }}
                    />
                  </TouchableOpacity>
                )}
              </View>

              {loading ? (
                <View style={{ alignItems: "center", paddingVertical: 36 }}>
                  <ActivityIndicator size="large" color={THEME.orange} />

                  <Text
                    style={{ marginTop: 12, fontSize: 14, color: THEME.orange }}
                  >
                    Loading feedback...
                  </Text>
                </View>
              ) : feedbacks.length === 0 ? (
                <View style={{ alignItems: "center", paddingVertical: 40 }}>
                  <MaterialCommunityIcons
                    name="inbox"
                    size={60}
                    color="#D9C7C0"
                  />

                  <Text
                    style={{
                      marginTop: 12,
                      fontSize: 17,
                      fontWeight: "800",
                      color: THEME.textMuted,
                    }}
                  >
                    No feedback yet
                  </Text>

                  <Text
                    style={{
                      marginTop: 4,
                      fontSize: 13,
                      color: "#9C8F8A",
                      textAlign: "center",
                    }}
                  >
                    Your submitted feedback will appear here
                  </Text>
                </View>
              ) : (
                visibleFeedbacks.map((feedback) => {
                  const isDeleting = deleting === feedback.id;
                  const isExpanded = expandedId === feedback.id;
                  const statusKey = feedback.status?.toLowerCase() ?? "";
                  const statusLabel = feedback.status
                    ? feedback.status.charAt(0).toUpperCase() +
                    feedback.status.slice(1)
                    : "";

                  const accentColor = getCategoryColor(
                    feedback.category ?? "Other"
                  );

                  return (
                    <TouchableOpacity
                      key={feedback.id}
                      onPress={() =>
                        setExpandedId(isExpanded ? null : feedback.id)
                      }
                      onLongPress={() => handleLongPress(feedback)}
                      delayLongPress={500}
                      activeOpacity={0.85}
                      style={{
                        backgroundColor: "#FFFFFF",
                        borderRadius: 18,
                        padding: 14,
                        marginBottom: 12,
                        borderLeftWidth: 5,
                        borderLeftColor: accentColor,
                        opacity: isDeleting ? 0.6 : 1,
                        elevation: 2,
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.06,
                        shadowRadius: 6,
                      }}
                    >
                      {/* Deleting Overlay */}

                      {isDeleting && (
                        <View
                          style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            borderRadius: 18,
                            backgroundColor: "rgba(255,255,255,0.95)",
                            alignItems: "center",
                            justifyContent: "center",
                            zIndex: 10,
                          }}
                        >
                          <ActivityIndicator size="large" color="#EF4444" />

                          <Text
                            style={{
                              marginTop: 10,
                              fontSize: 14,
                              fontWeight: "700",
                              color: "#EF4444",
                            }}
                          >
                            Deleting...
                          </Text>
                        </View>
                      )}

                      {/* Top row */}

                      <View style={{ flexDirection: "row", alignItems: "center" }}>
                        <View
                          style={{
                            width: 52,
                            height: 52,
                            borderRadius: 16,
                            backgroundColor: accentColor + "1A",
                            alignItems: "center",
                            justifyContent: "center",
                            marginRight: 12,
                          }}
                        >
                          <MaterialCommunityIcons
                            name={getCategoryIcon(feedback.category)}
                            size={26}
                            color={accentColor}
                          />
                        </View>

                        <View style={{ flex: 1 }}>
                          <Text
                            style={{
                              fontSize: 17,
                              fontWeight: "800",
                              color: THEME.textDark,
                            }}
                            numberOfLines={1}
                          >
                            {feedback.category}
                          </Text>

                          <Text
                            style={{ fontSize: 12, color: "#9C8F8A", marginTop: 2 }}
                            numberOfLines={1}
                          >
                            #{feedback.feedback_id}
                            {feedback.subcategory
                              ? `  ·  ${feedback.subcategory}`
                              : ""}
                          </Text>
                        </View>

                        <MaterialCommunityIcons
                          name={isExpanded ? "chevron-down" : "chevron-right"}
                          size={24}
                          color={THEME.textDark}
                        />
                      </View>

                      {/* Description */}

                      <Text
                        style={{
                          fontSize: 14,
                          lineHeight: 20,
                          color: "#4A3B37",
                          marginTop: 10,
                        }}
                        numberOfLines={isExpanded ? undefined : 2}
                      >
                        {feedback.description}
                      </Text>

                      {/* Department chip */}

                      {feedback.resolver_department &&
                        feedback.resolver_department !== "-" && (
                          <View
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              alignSelf: "flex-start",
                              backgroundColor: "#F3F4F6",
                              paddingHorizontal: 10,
                              paddingVertical: 6,
                              borderRadius: 10,
                              marginTop: 10,
                            }}
                          >
                            <MaterialCommunityIcons
                              name="domain"
                              size={14}
                              color="#6B7280"
                            />

                            <Text
                              style={{ fontSize: 12, color: "#6B7280", marginLeft: 6 }}
                            >
                              Assigned to:{" "}
                              <Text style={{ fontWeight: "700", color: "#374151" }}>
                                {feedback.resolver_department}
                              </Text>
                            </Text>
                          </View>
                        )}

                      {/* Footer */}

                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "space-between",
                          marginTop: 12,
                        }}
                      >
                        <View style={{ flexDirection: "row", alignItems: "center" }}>
                          <MaterialCommunityIcons
                            name="calendar-month-outline"
                            size={16}
                            color="#8A7C77"
                          />

                          <Text
                            style={{ fontSize: 12.5, color: "#6B5B55", marginLeft: 6 }}
                          >
                            {formatDate(feedback.created_at)}
                          </Text>

                          <View
                            style={{
                              width: 1,
                              height: 16,
                              backgroundColor: "#E3D8D0",
                              marginHorizontal: 10,
                            }}
                          />

                          <View
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              backgroundColor:
                                STATUS_BG[statusKey] ?? "#F3F4F6",
                              paddingHorizontal: 10,
                              paddingVertical: 5,
                              borderRadius: 999,
                            }}
                          >
                            <View
                              style={{
                                width: 8,
                                height: 8,
                                borderRadius: 4,
                                backgroundColor:
                                  STATUS_TEXT[statusKey] ?? "#6B7280",
                                marginRight: 6,
                              }}
                            />
                            <Text
                              style={{
                                fontSize: 12,
                                fontWeight: "700",
                                color: STATUS_TEXT[statusKey] ?? "#6B7280",
                              }}
                            >
                              {statusLabel}
                            </Text>
                          </View>
                        </View>

                        {feedback.response ? (
                          <TouchableOpacity
                            onPress={() =>
                              Alert.alert("Response", feedback.response)
                            }
                            hitSlop={8}
                          >
                            <Text
                              style={{
                                fontSize: 12.5,
                                fontWeight: "700",
                                color: THEME.maroon,
                              }}
                            >
                              View Response
                            </Text>
                          </TouchableOpacity>
                        ) : feedback.can_delete ? (
                          <Text style={{ fontSize: 11, color: "#A89B96" }}>
                            Hold to delete
                          </Text>
                        ) : null}
                      </View>
                    </TouchableOpacity>
                  );
                })
              )}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        {/* ── Subcategory Dropdown Modal ───────────────────────────────── */}

        <Modal
          visible={subcategoryDropdownVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setSubcategoryDropdownVisible(false)}
        >
          <TouchableOpacity
            style={{
              flex: 1,
              backgroundColor: "rgba(0,0,0,0.4)",
              justifyContent: "flex-end",
            }}
            activeOpacity={1}
            onPress={() => setSubcategoryDropdownVisible(false)}
          >
            <View
              style={{
                backgroundColor: THEME.card,
                borderTopLeftRadius: 28,
                borderTopRightRadius: 28,
                overflow: "hidden",
                maxHeight: "75%",
              }}
            >
              <View style={{ alignItems: "center", paddingTop: 12, paddingBottom: 4 }}>
                <View
                  style={{
                    width: 40,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: "#D9C7C0",
                  }}
                />
              </View>

              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingHorizontal: 20,
                  paddingTop: 12,
                  paddingBottom: 16,
                }}
              >
                <View>
                  <Text
                    style={{
                      fontSize: 19,
                      fontWeight: "800",
                      color: THEME.textDark,
                    }}
                  >
                    Select Subcategory
                  </Text>
                  {!!selectedType && (
                    <Text
                      style={{ fontSize: 12, color: THEME.textMuted, marginTop: 2 }}
                    >
                      {selectedType}
                    </Text>
                  )}
                </View>

                <TouchableOpacity
                  onPress={() => setSubcategoryDropdownVisible(false)}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: "#F1ECE8",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <MaterialCommunityIcons
                    name="close"
                    size={18}
                    color="#6B5B55"
                  />
                </TouchableOpacity>
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                style={{ maxHeight: 420 }}
                contentContainerStyle={{
                  paddingHorizontal: 16,
                  paddingBottom: 20,
                }}
              >
                {availableSubcategories.map((item, index) => {
                  const isSelected = selectedSubcategory === item;

                  const itemColor = getCategoryColor(selectedType || "Other");

                  return (
                    <TouchableOpacity
                      key={`${item}-${index}`}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingHorizontal: 12,
                        paddingVertical: 14,
                        marginBottom: 8,
                        borderRadius: 16,
                        backgroundColor: isSelected ? itemColor + "12" : "#FFFFFF",
                        borderWidth: isSelected ? 1.5 : 1,
                        borderColor: isSelected ? itemColor + "60" : THEME.border,
                      }}
                      onPress={() => {
                        setSelectedSubcategory(item);
                        setSubcategoryDropdownVisible(false);
                      }}
                      activeOpacity={0.7}
                    >
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          flex: 1,
                        }}
                      >
                        <View
                          style={{
                            width: 42,
                            height: 42,
                            borderRadius: 21,
                            backgroundColor: itemColor + "1F",
                            alignItems: "center",
                            justifyContent: "center",
                            marginRight: 12,
                          }}
                        >
                          <MaterialCommunityIcons
                            name="tag-outline"
                            size={21}
                            color={itemColor}
                          />
                        </View>

                        <Text
                          style={{
                            fontSize: 15,
                            fontWeight: "500",
                            color: isSelected ? itemColor : THEME.textDark,
                            flex: 1,
                          }}
                        >
                          {item}
                        </Text>
                      </View>

                      {isSelected ? (
                        <MaterialCommunityIcons
                          name="check-circle"
                          size={21}
                          color={itemColor}
                        />
                      ) : (
                        <View
                          style={{
                            width: 20,
                            height: 20,
                            borderRadius: 10,
                            borderWidth: 2,
                            borderColor: "#E3D8D0",
                          }}
                        />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* ── Success Popup ───────────────────────────────────────────── */}

        <Modal
          visible={!!successInfo}
          transparent
          animationType="fade"
          onRequestClose={() => setSuccessInfo(null)}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: "rgba(0,0,0,0.4)",
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: 24,
            }}
          >
            <View
              style={{
                width: "100%",
                backgroundColor: THEME.card,
                borderRadius: 28,
                padding: 24,
                alignItems: "center",
                elevation: 10,
                shadowColor: THEME.maroon,
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.2,
                shadowRadius: 14,
              }}
            >
              {/* Icon */}
              <View
                style={{
                  width: 84,
                  height: 84,
                  borderRadius: 42,
                  backgroundColor: "#FDE8D0",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 16,
                }}
              >
                <View
                  style={{
                    width: 58,
                    height: 58,
                    borderRadius: 29,
                    backgroundColor: THEME.maroon,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <MaterialCommunityIcons name="check" size={34} color="#FFFFFF" />
                </View>
              </View>

              <Text
                style={{
                  fontSize: 21,
                  fontWeight: "800",
                  color: THEME.textDark,
                  marginBottom: 6,
                }}
              >
                Feedback Submitted
              </Text>

              <Text
                style={{
                  fontSize: 13,
                  lineHeight: 20,
                  color: THEME.textMuted,
                  textAlign: "center",
                  marginBottom: 20,
                }}
              >
                Thank you for sharing your thoughts. Your feedback has been sent
                to the concerned department.
              </Text>

              {/* Details card */}
              <View
                style={{
                  width: "100%",
                  backgroundColor: "#FFFFFF",
                  borderRadius: 16,
                  padding: 16,
                  marginBottom: 20,
                  borderLeftWidth: 4,
                  borderLeftColor: THEME.orange,
                }}
              >
                {!!successInfo?.feedbackId && (
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 10,
                    }}
                  >
                    <Text style={{ fontSize: 12, color: "#9C8F8A" }}>
                      Reference ID
                    </Text>
                    <Text
                      style={{ fontSize: 14, fontWeight: "800", color: THEME.maroon }}
                    >
                      #{successInfo.feedbackId}
                    </Text>
                  </View>
                )}

                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 10,
                  }}
                >
                  <Text style={{ fontSize: 12, color: "#9C8F8A" }}>Category</Text>
                  <Text
                    style={{ fontSize: 14, fontWeight: "600", color: THEME.textDark }}
                  >
                    {successInfo?.category}
                  </Text>
                </View>

                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 10,
                  }}
                >
                  <Text style={{ fontSize: 12, color: "#9C8F8A" }}>
                    Subcategory
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={{
                      flex: 1,
                      textAlign: "right",
                      marginLeft: 16,
                      fontSize: 14,
                      fontWeight: "600",
                      color: THEME.textDark,
                    }}
                  >
                    {successInfo?.subcategory}
                  </Text>
                </View>

                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Text style={{ fontSize: 12, color: "#9C8F8A" }}>Status</Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      backgroundColor: STATUS_BG.pending,
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      borderRadius: 999,
                    }}
                  >
                    <View
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: STATUS_TEXT.pending,
                        marginRight: 6,
                      }}
                    />
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: "700",
                        color: STATUS_TEXT.pending,
                      }}
                    >
                      Pending
                    </Text>
                  </View>
                </View>
              </View>

              {/* Button */}
              <TouchableOpacity
                onPress={() => setSuccessInfo(null)}
                activeOpacity={0.85}
                style={{
                  width: "100%",
                  borderRadius: 999,
                  overflow: "hidden",
                  elevation: 4,
                }}
              >
                <LinearGradient
                  colors={SUBMIT_COLORS}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{ paddingVertical: 15, alignItems: "center" }}
                >
                  <Text style={{ fontSize: 16, fontWeight: "800", color: "#FFFFFF" }}>
                    Done
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
}