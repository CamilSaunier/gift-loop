const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "long",
  // The API sends midnight UTC: reading it in UTC keeps the same day in every time zone
  timeZone: "UTC",
});

const euroFormatter = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
});

/** "2026-12-24T00:00:00.000Z" → "24 décembre 2026" */
export function formatEventDate(isoDate: string): string {
  return dateFormatter.format(new Date(isoDate));
}

/** 3000 → "30,00 €" */
export function formatBudget(cents: number): string {
  return euroFormatter.format(cents / 100);
}

/** "2026-12-24T00:00:00.000Z" → "2026-12-24", the format of <input type="date"> */
export function toDateInputValue(isoDate: string): string {
  return isoDate.slice(0, 10);
}

/** 2999 → "29.99", 3000 → "30" */
export function centsToEuros(cents: number): string {
  return String(cents / 100);
}

/**
 * "29.99" → 2999. Rounded because 29.99 * 100 = 2998.9999999999995 in JavaScript.
 */
export function eurosToCents(euros: string): number {
  return Math.round(Number(euros) * 100);
}
