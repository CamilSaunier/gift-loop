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
