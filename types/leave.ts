export type LeaveStatus = "Pending" | "Approved" | "Rejected" | "Cancelled";

export type TimelineStep = {
  label: string;
  state: "done" | "active" | "bad" | "todo";
};

export type Leave = {
  id: number;
  code: string; // e.g. LV00012
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  totalDays: number;
  reason: string;
  status: LeaveStatus;
  remarks: string | null;
  reviewedAt: string | null;
  createdAt: string;
  timeline?: TimelineStep[]; // only on single-leave responses
};

export type LeaveBalance = {
  year: number;
  limit: number;
  used: number;
  remaining: number;
};

// The shape your local backend replies with
export type LocalResponse<T> = {
  status: boolean;
  message?: string;
  data: T;
};