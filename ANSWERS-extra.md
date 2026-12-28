# Week 12 Extra (Print Queue) — Explain It

## 1. Why `POST /jobs` answers `202 Accepted` instead of `201 Created`
`202 Accepted` promises that the server received the request and queued the work, not that the print job is already finished. If the request waited until all pages printed, users would be stuck waiting, server connections would stay tied up, and reverse proxies or clients could time out mid-job.

## 2. Why `live.ts` loads the list in the `open` listener, and why the store checks `version`
If the page loaded the list before opening the stream, any job added or updated between the HTTP response and the stream opening would be missed permanently. Loading inside `open` ensures the stream is already listening for changes, and comparing `version` prevents an older HTTP snapshot or out-of-order event from overwriting a newer SSE update.

## 3. Why Server-Sent Events are enough here, and what would need WebSockets
Only the server pushes live job updates while the browser creates or cancels jobs over normal HTTP, so one-way SSE over standard HTTP with automatic browser reconnection is simpler and sufficient. A feature needing low-latency bidirectional messaging over the same connection—such as live collaborative editing, real-time chat, or streaming client input—would call for WebSockets instead.

## 4. Why wait longer after each failure (exponential backoff)
Retrying immediately can cause a thundering herd where 200 failed jobs slam a recovering mail server all at once and keep it down. Exponential backoff spreads retries out over increasing intervals so the failing service has time to recover between attempts.

## 5. What happens to 3 waiting jobs on API restart, and what a real job queue changes
Because `JobsStore` keeps everything in memory, all 3 waiting jobs are lost permanently when the API restarts. A real job queue such as BullMQ backed by Redis persists jobs outside the Node process, survives restarts, safely coordinates multiple workers so no job runs twice, and handles retries, backoff, and failed-job tracking reliably.
