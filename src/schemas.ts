import type { InputSchemaMetaType, OutputSchemaMetaType, SecretSchemaMetaType } from "@fastgpt-plugin/sdk-factory";
import z from "zod";

const text = (title: string, description: string) => z.string().min(1).max(2048).meta({ title, description, toolDescription: description } satisfies InputSchemaMetaType);
const dateTime = (title: string) => z.string().min(1).max(64).meta({ title, description: "RFC 3339 date-time with timezone offset.", toolDescription: "RFC 3339 date-time." } satisfies InputSchemaMetaType);

export const googleCalendarSecretSchema = z.object({
  accessToken: z.string().min(1).meta({ title: "Google OAuth access token", description: "OAuth 2.0 bearer token with the minimum required Google Calendar scopes.", isSecret: true } satisfies SecretSchemaMetaType),
});

export const listEventsInputSchema = z.object({
  calendarId: text("Calendar ID", "Calendar identifier; use primary for the authenticated user's primary calendar.").default("primary"),
  timeMin: dateTime("Start time").optional().nullable(),
  timeMax: dateTime("End time").optional().nullable(),
  query: z.string().max(1024).optional().nullable().meta({ title: "Search query", description: "Free-text event search query.", toolDescription: "Free-text event search query." } satisfies InputSchemaMetaType),
  maxResults: z.number().int().min(1).max(250).default(20).meta({ title: "Maximum results", description: "Maximum events to return.", toolDescription: "Maximum events to return." } satisfies InputSchemaMetaType),
  pageToken: z.string().min(1).max(2048).optional().nullable().meta({ title: "Page token", description: "Pagination token from a previous response.", toolDescription: "Pagination token." } satisfies InputSchemaMetaType),
});

const eventFields = {
  calendarId: text("Calendar ID", "Calendar identifier; use primary for the primary calendar.").default("primary"),
  summary: text("Summary", "Event title."),
  description: z.string().max(8192).optional().nullable().meta({ title: "Description", description: "Optional event description.", toolDescription: "Optional event description." } satisfies InputSchemaMetaType),
  location: z.string().max(2048).optional().nullable().meta({ title: "Location", description: "Optional event location.", toolDescription: "Optional event location." } satisfies InputSchemaMetaType),
  start: dateTime("Start"),
  end: dateTime("End"),
  timeZone: z.string().min(1).max(128).optional().nullable().meta({ title: "Time zone", description: "Optional IANA time zone, such as Asia/Shanghai.", toolDescription: "IANA time zone." } satisfies InputSchemaMetaType),
  attendees: z.array(z.string().email()).max(100).optional().nullable().meta({ title: "Attendees", description: "Optional attendee email addresses.", toolDescription: "Attendee email addresses." } satisfies InputSchemaMetaType),
};
export const createEventInputSchema = z.object(eventFields).refine((v) => Date.parse(v.end) > Date.parse(v.start), { message: "end must be after start" });
export const updateEventInputSchema = z.object({ eventId: text("Event ID", "Google Calendar event identifier."), ...eventFields }).refine((v) => Date.parse(v.end) > Date.parse(v.start), { message: "end must be after start" });
export const deleteEventInputSchema = z.object({ calendarId: eventFields.calendarId, eventId: text("Event ID", "Google Calendar event identifier."), sendUpdates: z.enum(["all", "externalOnly", "none"]).default("none").meta({ title: "Send updates", description: "Who receives cancellation notifications.", toolDescription: "Cancellation notification mode." } satisfies InputSchemaMetaType) });

const eventSchema = z.object({ id: z.string(), status: z.string().optional(), summary: z.string().optional(), description: z.string().optional(), location: z.string().optional(), htmlLink: z.string().optional(), start: z.string().optional(), end: z.string().optional(), attendees: z.array(z.string()).optional() });
export const listEventsOutputSchema = z.object({ success: z.literal(true).meta({ title: "Success" } satisfies OutputSchemaMetaType), events: z.array(eventSchema), returnedCount: z.number().int().nonnegative(), nextPageToken: z.string().optional() });
export const eventOutputSchema = z.object({ success: z.literal(true), event: eventSchema });
export const deleteEventOutputSchema = z.object({ success: z.literal(true), eventId: z.string(), deleted: z.literal(true) });

export type Secrets = z.output<typeof googleCalendarSecretSchema>;
export type ListInput = z.output<typeof listEventsInputSchema>;
export type CreateInput = z.output<typeof createEventInputSchema>;
export type UpdateInput = z.output<typeof updateEventInputSchema>;
export type DeleteInput = z.output<typeof deleteEventInputSchema>;
export type EventOutput = z.output<typeof eventSchema>;
