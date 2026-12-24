// utils/fees.ts

import type {
  FeeOverview,
  Installment,
  InstallmentStatus,
  PaidOrder,
  RpsBaseResponse,
  RpsInstallment,
  RpsMonthlyResponse,
  RpsPaidDetail,
} from "@/types/fees";
import { toDateKey } from "@/utils/calendar";
import { formatDate } from "@/utils/format";
import { roundMoney, toAmount } from "@/utils/money";
import type { ReceiptOrder } from "@/utils/receipt-html";

const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Order ids that have a receipt page on the school's server.
const RECEIPT_ORDER_PREFIXES = ["RPS", "AF", "RF"];

export function isReceiptSupported(orderId?: string | null): boolean {
  if (!orderId) return false;
  const upper = orderId.toUpperCase();
  return RECEIPT_ORDER_PREFIXES.some((prefix) => upper.startsWith(prefix));
}

function toDueKey(value?: string | null): string {
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(value ?? "");
  return match ? match[1] : "";
}

// "2026-11" -> "Nov 2026". Falls back to the due date, then to a plain word.
function installmentLabel(monthYear?: string | null, dueKey = ""): string {
  const match = /^(\d{4})-(\d{2})/.exec(monthYear ?? "");
  if (match) return `${SHORT_MONTHS[Number(match[2]) - 1]} ${match[1]}`;
  if (monthYear && monthYear.trim()) return monthYear.trim();
  return dueKey ? formatDate(dueKey) : "Installment";
}

function toInstallment(
  item: RpsInstallment,
  index: number,
  todayKey: string
): Installment {
  const dueDate = toDueKey(item.due_date);
  const isPaid = Boolean(item.is_paid);
  const fine = toAmount(item.fine_amount);
  const finePaid = toAmount(item.fine_paid_amount);
  const fineOwed = Math.max(fine - finePaid, 0);

  let status: InstallmentStatus = "Due";
  if (isPaid) status = "Paid";
  else if (item.has_fine || (dueDate && dueDate < todayKey)) status = "Overdue";

  return {
    index,
    label: installmentLabel(item.month_year, dueDate),
    dueDate,
    amount: toAmount(item.amount),
    paid: toAmount(item.paid_amount),
    fine,
    finePaid,
    fineDays: toAmount(item.fine_days),
    fineOwed,
    payable: isPaid ? 0 : toAmount(item.remaining_amount),
    isPaid,
    status,
  };
}

function timeOf(value?: string | null): number {
  const time = new Date((value ?? "").replace(" ", "T")).getTime();
  return Number.isNaN(time) ? 0 : time;
}

function toPaidOrder(item: RpsPaidDetail): PaidOrder {
  return {
    orderId: String(item.order_id ?? ""),
    amount: toAmount(item.txn_amt),
    date: item.txn_date ?? "",
    breakdown: (item.payment_types ?? []).map((part) => ({
      type: part.type,
      amount: toAmount(part.paid_amt),
    })),
  };
}

// Turns the two server responses into one tidy object for the screens.
export function normalizeFees(
  base: RpsBaseResponse | null | undefined,
  monthly: RpsMonthlyResponse | null | undefined,
  todayKey: string = toDateKey(new Date())
): FeeOverview {
  const student = base?.student;
  const structure = (base?.fees ?? []).map((fee) => ({
    name: fee.fees_type_name,
    amount: toAmount(fee.amount),
  }));

  const installments = (monthly?.fees ?? []).map((item, index) =>
    toInstallment(item, index, todayKey)
  );
  const paidOrders = (monthly?.paidDetails ?? [])
    .map(toPaidOrder)
    .sort((a, b) => timeOf(b.date) - timeOf(a.date));

  const totalFee = roundMoney(
    structure.reduce((sum, line) => sum + line.amount, 0)
  );
  const totalPaid = roundMoney(
    installments.reduce((sum, item) => sum + item.paid, 0)
  );
  const balance = roundMoney(
    installments.reduce((sum, item) => sum + item.payable, 0)
  );
  const totalFine = roundMoney(
    installments.reduce(
      (sum, item) => sum + (item.isPaid ? 0 : item.fineOwed),
      0
    )
  );
  // Prefer the server's own idea of the next unpaid installment.
  const hinted = monthly?.first_unpaid_index;
  const nextDue =
    typeof hinted === "number" && hinted >= 0 && installments[hinted] && !installments[hinted].isPaid
      ? installments[hinted]
      : installments.find((item) => !item.isPaid) ?? null;

  return {
    student: {
      id: String(student?.id ?? ""),
      name: student?.stud_name ?? "",
      school: student?.clg_name ?? "",
      className: student?.cor_name ?? "",
      section: student?.branch_sub_name ?? "",
    },
    structure,
    totalFee,
    installments,
    paidOrders,
    totalPaid,
    balance,
    totalFine,
    nextDue,
  };
}

export function hasNoFeeData(overview: FeeOverview): boolean {
  return (
    overview.structure.length === 0 &&
    overview.installments.length === 0 &&
    overview.paidOrders.length === 0
  );
}

export function toReceiptOrder(
  overview: FeeOverview,
  order: PaidOrder
): ReceiptOrder {
  const types = order.breakdown.map((part) => part.type).filter(Boolean);

  return {
    orderId: order.orderId,
    studentName: overview.student.name,
    schoolName: overview.student.school,
    className: [overview.student.className, overview.student.section]
      .filter(Boolean)
      .join(" - "),
    feeTypeLabel: types.length > 1 ? types.join(" + ") : "School fees",
    amount: order.amount,
    dateLabel: formatDate(order.date),
    breakdown: order.breakdown,
  };
}