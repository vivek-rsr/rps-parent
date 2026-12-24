// utils/receipt-html.ts
// Builds the HTML of a fee receipt. Every value that comes from the server is
// escaped, so a name or order id can never inject markup into the PDF.

import { escapeHtml } from "@/utils/html";
import { formatMoney } from "@/utils/money";

export interface ReceiptOrder {
  orderId: string;
  studentName: string;
  schoolName: string;
  className: string;
  feeTypeLabel: string;
  amount: number;
  dateLabel: string;
  breakdown: { type: string; amount: number }[];
}

export interface ReceiptSchool {
  phone?: string;
  email?: string;
  logoUrl?: string;
  verifyUrl: string; // page that shows the receipt; the order id is appended
  qrServiceUrl: string; // turns a text into a QR image
}

function tableRows(order: ReceiptOrder): string {
  const total = `<tr class="total"><td>Total</td><td>${escapeHtml(formatMoney(order.amount))}</td></tr>`;

  if (order.breakdown.length > 1) {
    const rows = order.breakdown
      .map(
        (part) =>
          `<tr><td>${escapeHtml(part.type)} fees</td><td>${escapeHtml(formatMoney(part.amount))}</td></tr>`
      )
      .join("");
    return rows + total;
  }

  return `<tr><td>Amount paid</td><td>${escapeHtml(formatMoney(order.amount))}</td></tr>${total}`;
}

export function buildReceiptHtml(order: ReceiptOrder, school: ReceiptSchool): string {
  const qrSrc =
    school.qrServiceUrl +
    encodeURIComponent(school.verifyUrl + encodeURIComponent(order.orderId));

  const contact = [school.phone, school.email]
    .filter(Boolean)
    .map((line) => `<div class="muted">${escapeHtml(line)}</div>`)
    .join("");

  // The QR code is optional: without a QR service the receipt has none.
  const qrImage = school.qrServiceUrl
    ? `<img src="${escapeHtml(
      school.qrServiceUrl +
      encodeURIComponent(school.verifyUrl + encodeURIComponent(order.orderId))
    )}" alt="" width="110" height="110" />`
    : "";


  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: sans-serif; color: #292D32; padding: 24px; }
  .card { border: 2px dashed #B4B6B7; padding: 20px; }
  .head { display: flex; align-items: center; }
  .logo { width: 64px; height: 64px; object-fit: contain; margin-right: 16px; }
  .school { font-size: 20px; font-weight: 700; }
  .muted { font-size: 12px; color: #6B7075; margin-top: 2px; }
  .title { margin: 16px 0 8px; font-size: 16px; font-weight: 700; letter-spacing: 1px; }
  hr { border: 0; border-top: 1px solid #E4E6E7; margin: 12px 0; }
  .grid { display: flex; flex-wrap: wrap; }
  .item { width: 50%; font-size: 13px; margin-bottom: 8px; }
  .label { color: #6B7075; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th, td { text-align: left; padding: 10px 8px; font-size: 14px; border-bottom: 1px solid #E4E6E7; }
  th:last-child, td:last-child { text-align: right; }
  .total td { font-weight: 700; font-size: 16px; border-bottom: 0; }
  .foot { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 16px; }
  .note { font-size: 11px; color: #6B7075; margin-top: 4px; }
</style>
</head>
<body>
  <div class="card">
    <div class="head">
      ${school.logoUrl ? `<img class="logo" src="${escapeHtml(school.logoUrl)}" alt="" />` : ""}
      <div>
        <div class="school">${escapeHtml(order.schoolName || "School")}</div>
        ${contact}
      </div>
    </div>

    <div class="title">FEE RECEIPT</div>
    <hr />

    <div class="grid">
      <div class="item"><span class="label">Student: </span>${escapeHtml(order.studentName.toUpperCase())}</div>
      <div class="item"><span class="label">Order ID: </span>#${escapeHtml(order.orderId)}</div>
      <div class="item"><span class="label">Class: </span>${escapeHtml(order.className.toUpperCase())}</div>
      <div class="item"><span class="label">Fee type: </span>${escapeHtml(order.feeTypeLabel)}</div>
    </div>

    <table>
      <thead><tr><th>Description</th><th>Amount</th></tr></thead>
      <tbody>${tableRows(order)}</tbody>
    </table>

    <div class="foot">
      <div>
        <div class="item"><span class="label">Date: </span>${escapeHtml(order.dateLabel)}</div>
        <div class="item">Thank you for your payment.</div>
        <div class="note">This is a system generated receipt. No seal or signature required.</div>
      </div>
      ${qrImage}
      </div>
  </div>
</body>
</html>`;
}