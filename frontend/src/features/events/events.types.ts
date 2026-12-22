/**
 * Event returned by the API. Named GiftEvent because `Event` is already
 * a built-in browser type (DOM events).
 * Dates are ISO strings: JSON has no Date type.
 */
export interface GiftEvent {
  id: string;
  name: string;
  description: string | null;
  /** Date only, sent back as "2026-12-24T00:00:00.000Z" (midnight UTC). */
  eventDate: string | null;
  /** Euro cents: 3000 = 30,00 €. */
  budgetCents: number | null;
  organizerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEventData {
  name: string;
  description?: string;
  /** "YYYY-MM-DD" */
  eventDate?: string;
  budgetCents?: number;
}

/** Absent field: unchanged. null: cleared. */
export interface UpdateEventData {
  name?: string;
  description?: string | null;
  eventDate?: string | null;
  budgetCents?: number | null;
}
