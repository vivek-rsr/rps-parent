// types/dashboard.ts
// Shapes returned by GET /dashboard (checked against the school test API).
// Every field except `student` can be missing, so screens must default them.

export type AttendanceStatus =
  | "present"
  | "absent"
  | "holiday"
  | "no_essl"
  | (string & {});

export interface DashboardStudent {
  id: number;
  stud_name: string;
  stud_profile_pic?: string | null; // file name only
  student_profile_pic?: string | null; // full photo URL
  clg_id?: number;
  current_status?: string | null;
  essl_id?: string | null;
}

export interface DashboardAttendance {
  attendanceStatus: AttendanceStatus;
  date?: string;
  inTime?: string | null;
  outTime?: string | null;
  holidayReason?: string | null;
  message?: string | null;
}

export interface TimetableEntry {
  timeFrom: string;
  timeTo?: string | null;
  subjectName: string;
  teacherName?: string | null;
}

export interface DashboardEvent {
  id: number;
  title: string;
  date: string; // "2026-10-10"
  time?: string | null; // "18:00:00"
  location?: string | null;
  image_url?: string | null;
  is_active?: number | boolean;
}

export interface DashboardData {
  student: DashboardStudent;
  attendance?: DashboardAttendance | null;
  timeTable?: TimetableEntry[] | null;
  events?: DashboardEvent[] | null;
  gatePassVisible?: boolean;
}