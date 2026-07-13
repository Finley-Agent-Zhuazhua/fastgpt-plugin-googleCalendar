import { formatEvent, GoogleCalendarClient } from "./client";
import type { CreateInput, DeleteInput, ListInput, Secrets, UpdateInput } from "./schemas";
export async function listEvents(input: ListInput & Secrets) { const data = await new GoogleCalendarClient(input.accessToken).list(input); const events = Array.isArray(data.items) ? data.items.map(formatEvent) : []; return { success: true as const, events, returnedCount: events.length, ...(typeof data.nextPageToken === "string" ? { nextPageToken: data.nextPageToken } : {}) }; }
export async function createEvent(input: CreateInput & Secrets) { return { success: true as const, event: formatEvent(await new GoogleCalendarClient(input.accessToken).create(input)) }; }
export async function updateEvent(input: UpdateInput & Secrets) { return { success: true as const, event: formatEvent(await new GoogleCalendarClient(input.accessToken).update(input)) }; }
export async function deleteEvent(input: DeleteInput & Secrets) { await new GoogleCalendarClient(input.accessToken).delete(input); return { success: true as const, eventId: input.eventId, deleted: true as const }; }
