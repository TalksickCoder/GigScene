import type { CurrencyCode } from "../types/trip";

const CURRENCY_LOCALES: Record<CurrencyCode, string> = {
  INR: "en-IN",
  USD: "en-US",
  EUR: "de-DE",
  GBP: "en-GB",
};

/** Format a numeric amount cleanly using Indian numbering for INR by default. */
export function formatCurrency(
  amount: number,
  currency: CurrencyCode = "INR"
): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat(CURRENCY_LOCALES[currency], {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(safe);
}

/** Return the currency symbol for compact UI labels. */
export function getCurrencySymbol(currency: CurrencyCode = "INR"): string {
  switch (currency) {
    case "INR":
      return "₹";
    case "USD":
      return "$";
    case "EUR":
      return "€";
    case "GBP":
      return "£";
  }
}
