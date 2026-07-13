# Google Calendar for FastGPT

Google Calendar 工具集，支持查询、创建、更新和删除日程。

## 工具
- `listEvents`：按时间范围和关键词查询事件，支持分页。
- `createEvent`：创建带描述、地点和参会人的定时事件。
- `updateEvent`：按事件 ID 更新完整事件内容。
- `deleteEvent`：删除事件，并可配置参会人通知。

## Secret
配置 `accessToken`：Google OAuth 2.0 access token。按操作授予最小权限（只读查询可用 `calendar.readonly`，写操作需要 `calendar.events`）。不要将 token 写入源码或提交到 Git。

## 输入时间
`start`、`end`、`timeMin`、`timeMax` 使用 RFC 3339，例如 `2026-07-13T10:00:00+08:00`。`calendarId` 默认 `primary`。

## 本地验证
```bash
pnpm install --frozen-lockfile
pnpm test
pnpm type-check
pnpm build
pnpm check
pnpm pack
```

测试使用 mock HTTP 响应覆盖请求构造、响应解析、删除及 API 错误路径，不需要真实凭证。
