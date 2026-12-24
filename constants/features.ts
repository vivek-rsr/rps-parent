// constants/features.ts
// One list of features, shared by the Home grid and the Academics tab.
// A feature without a `route` is not built yet and shows "Soon". When a
// feature's screen is finished, adding its route here lights it up everywhere.

import type { IconName } from "@/components/ui";
import type { Href } from "expo-router";

export type FeatureKey =
  | "subjects"
  | "attendance"
  | "timetable"
  | "notes"
  | "questionBank"
  | "homework"
  | "gatePass"
  | "feedback"
  | "events"
  | "mcq"
  | "leave"

export type Feature = {
  label: string;
  icon: IconName;
  route?: Href;
};

export const FEATURES: Record<FeatureKey, Feature> = {
  subjects: { label: "Subjects", icon: "book-open-variant", route: "/subjects" },
  attendance: { label: "Attendance", icon: "calendar-check-outline", route: "/attendance" },
  timetable: { label: "Timetable", icon: "clock-time-four-outline", route: "/timetable" },
   notes: { label: "Notes", icon: "note-text-outline", route: "/notes" },
  questionBank: { label: "Question bank", icon: "file-question-outline", route: "/question-bank" },
  homework: { label: "Homework", icon: "notebook-edit-outline", route: "/homework" },
    gatePass: { label: "Gate pass", icon: "qrcode" },
  feedback: { label: "Feedback", icon: "message-alert-outline", route: "/feedback" },
  events: { label: "Events", icon: "calendar-star" },
    mcq: { label: "MCQ test", icon: "clipboard-check-outline", route: "/mcq" },
  leave: { label: "Leave", icon: "calendar-remove", route: "/leave" },
};