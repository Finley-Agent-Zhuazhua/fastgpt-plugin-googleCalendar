import { createToolHandler, defineToolSet } from "@fastgpt-plugin/sdk-factory";
import { createEvent, deleteEvent, listEvents, updateEvent } from "./src/operations";
import { createEventInputSchema, deleteEventInputSchema, deleteEventOutputSchema, eventOutputSchema, googleCalendarSecretSchema, listEventsInputSchema, listEventsOutputSchema, updateEventInputSchema, type Secrets } from "./src/schemas";
const secrets = (s: Secrets | undefined) => { if (!s?.accessToken?.trim()) throw new Error("Google Calendar accessToken secret is required"); return s; };
const handlers = {
 list: createToolHandler({ inputSchema: listEventsInputSchema, outputSchema: listEventsOutputSchema, secretSchema: googleCalendarSecretSchema, handler: (input, ctx) => listEvents({ ...input, ...secrets(ctx.secrets) }) }),
 create: createToolHandler({ inputSchema: createEventInputSchema, outputSchema: eventOutputSchema, secretSchema: googleCalendarSecretSchema, handler: (input, ctx) => createEvent({ ...input, ...secrets(ctx.secrets) }) }),
 update: createToolHandler({ inputSchema: updateEventInputSchema, outputSchema: eventOutputSchema, secretSchema: googleCalendarSecretSchema, handler: (input, ctx) => updateEvent({ ...input, ...secrets(ctx.secrets) }) }),
 delete: createToolHandler({ inputSchema: deleteEventInputSchema, outputSchema: deleteEventOutputSchema, secretSchema: googleCalendarSecretSchema, handler: (input, ctx) => deleteEvent({ ...input, ...secrets(ctx.secrets) }) }),
};
export default defineToolSet({ manifest: { pluginId: "googleCalendar", name: { en: "Google Calendar", "zh-CN": "Google 日历" }, description: { en: "List, create, update, and delete Google Calendar events.", "zh-CN": "查询、创建、更新和删除 Google 日历事件。" }, version: "0.1.0", versionDescription: { en: "Initial event management toolset.", "zh-CN": "初始日程管理工具集。" }, toolDescription: "Manage Google Calendar events using OAuth with fixed Google API endpoints.", tutorialUrl: "https://developers.google.com/calendar/api/guides/overview", tags: ["tools", "productivity"], permission: [] }, secretSchema: googleCalendarSecretSchema, children: [
 { id: "listEvents", name: { en: "List Events", "zh-CN": "查询日程" }, description: { en: "List and search calendar events.", "zh-CN": "查询和搜索日历事件。" }, toolDescription: "List events by time range and query with pagination.", handler: handlers.list },
 { id: "createEvent", name: { en: "Create Event", "zh-CN": "创建日程" }, description: { en: "Create a calendar event.", "zh-CN": "创建日历事件。" }, toolDescription: "Create a timed event with attendees.", handler: handlers.create },
 { id: "updateEvent", name: { en: "Update Event", "zh-CN": "更新日程" }, description: { en: "Replace a calendar event.", "zh-CN": "更新日历事件。" }, toolDescription: "Replace an existing event's fields.", handler: handlers.update },
 { id: "deleteEvent", name: { en: "Delete Event", "zh-CN": "删除日程" }, description: { en: "Delete a calendar event.", "zh-CN": "删除日历事件。" }, toolDescription: "Delete an event and optionally notify attendees.", handler: handlers.delete },
] });
