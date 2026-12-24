// utils/fee-selection.ts
// Which months a parent has chosen to pay. As in the old app, months are paid
// in order: choosing a month also chooses every earlier unpaid month, so the
// selection is always "the first N unpaid months". That is why the selection
// is stored as one number.

import type { Installment } from "@/types/fees";
import { roundMoney } from "@/utils/money";

// Installments still to be paid, in due order.
export function getUnpaid(installments: Installment[]): Installment[] {
  return installments.filter((item) => !item.isPaid);
}

// Tapping the unpaid month at `position` (0 = the first unpaid month):
//  - if it is already chosen, it and every later month are unchosen;
//  - otherwise it and every earlier unpaid month are chosen.
export function toggleCount(currentCount: number, position: number): number {
  return position < currentCount ? position : position + 1;
}

// How many of the leading unpaid months are overdue.
export function overdueCount(unpaid: Installment[]): number {
  let count = 0;
  while (count < unpaid.length && unpaid[count].status === "Overdue") count++;
  return count;
}

export interface SelectionSummary {
  count: number;
  total: number; // what the parent would pay (includes unpaid late fines)
  fine: number; // the late-fine part of that total
  labels: string[]; // "Jun 2026", "Jul 2026", ...
}

export function summarizeSelection(selected: Installment[]): SelectionSummary {
  return {
    count: selected.length,
    total: roundMoney(selected.reduce((sum, item) => sum + item.payable, 0)),
    fine: roundMoney(selected.reduce((sum, item) => sum + item.fineOwed, 0)),
    labels: selected.map((item) => item.label),
  };
}