// utils/money.ts

// Amounts arrive as numbers or strings like "3,500.00".
// Whole paise: 77441.99999999999 -> 77442
export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

// Amounts arrive as numbers or strings like "3,500.00". The server's values
// carry float noise (83262.001953125), so they are rounded to whole paise.
export function toAmount(value: unknown): number {
  const parsed =
    typeof value === "number"
      ? value
      : parseFloat(String(value ?? "").replace(/,/g, ""));
  return Number.isFinite(parsed) ? roundMoney(parsed) : 0;
}

// Indian digit grouping: 123456 -> "₹1,23,456", 1234.5 -> "₹1,234.50"
export function formatMoney(value: unknown): string {
  const amount = toAmount(value);
  const [whole, decimals] = Math.abs(amount).toFixed(2).split(".");

  const last3 = whole.slice(-3);
  const rest = whole.slice(0, -3);
  const grouped = rest
    ? `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",")},${last3}`
    : last3;

  const text = decimals === "00" ? grouped : `${grouped}.${decimals}`;
  return `${amount < 0 ? "-" : ""}\u20B9${text}`;
}