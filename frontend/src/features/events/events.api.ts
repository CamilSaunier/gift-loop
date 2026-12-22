import { apiRequest } from "../../lib/api-client";

import type { CreateEventData, GiftEvent, UpdateEventData } from "./events.types";

/** Events organized by the current user, newest first. */
export function getMyEvents(): Promise<GiftEvent[]> {
  return apiRequest<GiftEvent[]>("/events");
}

/** @throws {ApiError} 404 when the event does not exist or belongs to someone else */
export function getEvent(id: string): Promise<GiftEvent> {
  return apiRequest<GiftEvent>(`/events/${id}`);
}

export function createEvent(data: CreateEventData): Promise<GiftEvent> {
  return apiRequest<GiftEvent>("/events", { method: "POST", body: data });
}

export function updateEvent(id: string, data: UpdateEventData): Promise<GiftEvent> {
  return apiRequest<GiftEvent>(`/events/${id}`, { method: "PATCH", body: data });
}

export function deleteEvent(id: string): Promise<void> {
  return apiRequest<void>(`/events/${id}`, { method: "DELETE" });
}
