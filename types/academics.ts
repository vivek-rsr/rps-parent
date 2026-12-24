// types/academics.ts
// Shapes returned by /dashboard/subjects, /attendance/data and
// /timetable/date/:date, taken from the old app's code. Every field can be
// missing, so screens must handle empty values.

export interface Subject {
  id: number | string;
  subject_id?: number | string | null;
  subject_name: string;
  emp_name?: string | null; // teacher
  subject_type?: string | null;
}

export interface SubjectsData {
  subjects?: Subject[];
}

export interface AttendanceDay {
  dateRaw: string; // "2026-11-18"
  date?: string; // display date from the server
  holidayFor?: string | null; // holiday name, empty on normal days
  biometric?: string | null; // "P" present, "A" absent
  clockInTime?: string | null;
  class_present?: number | string | null;
  class_absent?: number | string | null;
  total_classes?: number | string | null;
}

export interface AttendanceSummary {
  overall_attendance_percentage?: number | string | null;
  total_classes?: number | string | null;
  total_present?: number | string | null;
}

export interface AttendanceData {
  studentName?: string;
  todayClockIn?: string | null;
  session?: string | null;
  dateRange?: { from: string; to: string } | null;
  finalData?: AttendanceDay[] | null;
  attendanceData?: AttendanceSummary | null;
}

export interface TimetablePeriod {
  id?: number | string;
  timeFrom: string;
  timeTo?: string | null;
  subjectName?: string | null;
  roomNo?: string | null;
  teacherName?: string | null;
  emp_name?: string | null; // the subjects API calls the teacher this
}

export interface TimetableDayData {
  timetable?: TimetablePeriod[];
}