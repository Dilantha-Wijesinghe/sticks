import type { CurrencyCode } from "@/types";

interface CurrencyInfo {
  code: CurrencyCode;
  symbol: string;
  label: string;
  locale: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyInfo> = {
  LKR: { code: "LKR", symbol: "Rs", label: "Sri Lankan Rupee", locale: "en-LK" },
  USD: { code: "USD", symbol: "$", label: "US Dollar", locale: "en-US" },
  EUR: { code: "EUR", symbol: "€", label: "Euro", locale: "en-IE" },
  GBP: { code: "GBP", symbol: "£", label: "British Pound", locale: "en-GB" },
  INR: { code: "INR", symbol: "₹", label: "Indian Rupee", locale: "en-IN" },
  AUD: { code: "AUD", symbol: "A$", label: "Australian Dollar", locale: "en-AU" },
};

export const CURRENCY_LIST = Object.values(CURRENCIES);

/** Format an amount with the currency symbol, e.g. "Rs 280" or "$12.50". */
export function formatMoney(amount: number, code: CurrencyCode): string {
  const info = CURRENCIES[code] ?? CURRENCIES.LKR;
  // Whole numbers read cleaner without decimals (common for LKR/INR/JPY-style).
  const hasFraction = Math.abs(amount % 1) > 1e-9;
  const n = amount.toLocaleString(info.locale, {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  });
  return `${info.symbol} ${n}`;
}

export function currencySymbol(code: CurrencyCode): string {
  return (CURRENCIES[code] ?? CURRENCIES.LKR).symbol;
}
