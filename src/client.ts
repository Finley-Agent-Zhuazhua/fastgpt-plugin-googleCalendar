import type { CreateInput, DeleteInput, EventOutput, ListInput, UpdateInput } from "./schemas";

export const CALENDAR_API_BASE = "https://www.googleapis.com/calendar/v3";

export class GoogleCalendarClient {
  constructor(private readonly token: string, private readonly fetchFn: typeof fetch = fetch) {
    if (!token.trim()) throw new Error("Google Calendar accessToken secret is required");
  }
  async list(input: ListInput): Promise<Record<string, unknown>> {
    const url = this.url(`/calendars/${encodeURIComponent(input.calendarId)}/events`);
    url.searchParams.set("singleEvents", "true"); url.searchParams.set("orderBy", "startTime"); url.searchParams.set("maxResults", String(input.maxResults));
    if (input.timeMin) url.searchParams.set("timeMin", input.timeMin); if (input.timeMax) url.searchParams.set("timeMax", input.timeMax); if (input.query) url.searchParams.set("q", input.query); if (input.pageToken) url.searchParams.set("pageToken", input.pageToken);
    return this.request("GET", url);
  }
  create(input: CreateInput) { return this.request("POST", this.url(`/calendars/${encodeURIComponent(input.calendarId)}/events`), eventBody(input)); }
  update(input: UpdateInput) { return this.request("PUT", this.url(`/calendars/${encodeURIComponent(input.calendarId)}/events/${encodeURIComponent(input.eventId)}`), eventBody(input)); }
  async delete(input: DeleteInput): Promise<void> { const url = this.url(`/calendars/${encodeURIComponent(input.calendarId)}/events/${encodeURIComponent(input.eventId)}`); url.searchParams.set("sendUpdates", input.sendUpdates); await this.request("DELETE", url); }
  private url(path: string) { return new URL(`${CALENDAR_API_BASE}${path}`); }
  private async request(method: string, url: URL, body?: Record<string, unknown>): Promise<Record<string, unknown>> {
    const response = await this.fetchFn(url, { method, headers: { Authorization: `Bearer ${this.token}`, Accept: "application/json", ...(body ? { "Content-Type": "application/json" } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
    const text = await response.text(); let payload: unknown = {};
    if (text) { try { payload = JSON.parse(text); } catch { throw new Error(`Invalid JSON from Google Calendar ${url.pathname}`); } }
    if (!response.ok) throw new Error(`Google Calendar API ${method} ${url.pathname} failed: ${errorMessage(payload, response.statusText)}`);
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) return {};
    return payload as Record<string, unknown>;
  }
}

function eventBody(input: CreateInput | UpdateInput): Record<string, unknown> { const body: Record<string, unknown> = { summary: input.summary, start: { dateTime: input.start, ...(input.timeZone ? { timeZone: input.timeZone } : {}) }, end: { dateTime: input.end, ...(input.timeZone ? { timeZone: input.timeZone } : {}) } }; if (input.description) body.description = input.description; if (input.location) body.location = input.location; if (input.attendees) body.attendees = input.attendees.map(email => ({ email })); return body; }
export function formatEvent(value: unknown): EventOutput { if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Google Calendar event must be an object"); const v = value as Record<string, unknown>; if (typeof v.id !== "string" || !v.id) throw new Error("Google Calendar event missing id"); const out: EventOutput = { id: v.id }; for (const key of ["status", "summary", "description", "location", "htmlLink"] as const) if (typeof v[key] === "string") out[key] = v[key]; out.start = readDate(v.start); out.end = readDate(v.end); if (Array.isArray(v.attendees)) out.attendees = v.attendees.flatMap(a => a && typeof a === "object" && typeof (a as Record<string, unknown>).email === "string" ? [(a as Record<string, unknown>).email as string] : []); return out; }
function readDate(value: unknown) { if (!value || typeof value !== "object") return undefined; const v = value as Record<string, unknown>; return typeof v.dateTime === "string" ? v.dateTime : typeof v.date === "string" ? v.date : undefined; }
function errorMessage(value: unknown, fallback: string) { if (value && typeof value === "object") { const e = (value as Record<string, unknown>).error; if (e && typeof e === "object" && typeof (e as Record<string, unknown>).message === "string") return (e as Record<string, unknown>).message as string; } return fallback; }
