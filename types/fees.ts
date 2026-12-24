// types/fees.ts

// ── Raw shapes from /fees/rps/base and /fees/rps/monthly ────────────────────
// Taken from the old app's code. Amounts can arrive as numbers or strings.

type Money = number | string | null;

export interface RpsStudent {
  id?: number | string;
  stud_name?: string | null;
  clg_name?: string | null; // school name
  cor_name?: string | null; // class
  branch_sub_name?: string | null; // stream / section
}

export interface RpsFeeType {
  fees_type_name: string;
  amount: Money;
}

export interface RpsBaseResponse {
  student?: RpsStudent;
  fees?: RpsFeeType[];
}

export interface RpsInstallment {
  amount?: Money;
  paid_amount?: Money;
  fine_amount?: Money;
  fine_paid_amount?: Money;
  remaining_amount?: Money;
  due_date?: string | null;
  month_year?: string | null;
  fine_days?: number | null;
  is_fine_applicable?: number | boolean | null;
  has_fine?: boolean | null;
  is_paid?: boolean | null;
}

export interface RpsPaidDetail {
  order_id: string;
  txn_amt?: Money;
  txn_date?: string | null;
  payment_types?: { type: string; paid_amt: Money }[] | null;
}

export interface RpsMonthlyResponse {
  fees?: RpsInstallment[];
  paidDetails?: RpsPaidDetail[];
  first_unpaid_index?: number | null;
}

// ── What the screens use ────────────────────────────────────────────────────

export type InstallmentStatus = "Paid" | "Due" | "Overdue";

export interface FeeStudent {
  id: string;
  name: string;
  school: string;
  className: string;
  section: string;
}

export interface FeeLine {
  name: string;
  amount: number;
}

export interface Installment {
  index: number;
  label: string; // "Nov 2026"
  dueDate: string; // "2026-11-10", or "" if unknown
  amount: number;
  paid: number;
  fineOwed: number; // late fine still unpaid
  payable: number; // what is still to pay for this installment
  isPaid: boolean;
  status: InstallmentStatus;
  fine: number; // late fine charged
  finePaid: number;
  fineDays: number; // days the payment is late
}

export interface PaidOrder {
  orderId: string;
  amount: number;
  date: string;
  breakdown: { type: string; amount: number }[];
}

export interface FeeOverview {
  student: FeeStudent;
  structure: FeeLine[];
  totalFee: number;
  installments: Installment[];
  paidOrders: PaidOrder[];
  totalPaid: number;
  balance: number;
  totalFine: number; // unpaid late fines across all installments
  nextDue: Installment | null;
}