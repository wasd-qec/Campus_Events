# Week 12 — Explain It

## 1. Polling vs Server-Sent Events vs WebSockets for live seat counts
Polling repeatedly sends HTTP requests on a timer, which wastes bandwidth when nothing changes and still feels delayed. Server-Sent Events (SSE) push one-way updates over a single long-lived HTTP connection with automatic browser reconnection, while WebSockets open a full bidirectional channel for both directions. If I could not install `socket.io`, I would pick SSE because seat updates only flow from server to client, so it avoids polling overhead and is simpler than managing raw WebSockets.

## 2. Why data is still changed only with HTTP requests while the socket only announces changes
HTTP gives clear request-response semantics with standard status codes, validation, authentication, rate limiting, and error handling so the client knows immediately whether a booking succeeded. It also keeps the app working if the socket disconnects or fails to connect, because users can still browse and book normally and simply refresh for updates.

## 3. What messages a forged token gets and can never get
A forged token fails JWT verification, so `handleConnection` logs a warning and leaves the socket connected as an anonymous client. It still receives public `seats` broadcasts sent with `server.emit(...)` to everyone, because seat counts are public. It can never receive personal `notification` messages because it never joins any `user:<id>` room.

## 4. What happens with two API servers behind a load balancer, and the usual fix
If Dara's booking hits server 1 while the organiser's socket is connected to server 2, server 1's in-memory Socket.IO server does not know about server 2's clients. The organiser misses both the seat update and the notification. The usual fix is to attach a shared pub/sub adapter (such as `@socket.io/redis-adapter` backed by Redis) so emits on any server are fanned out to all servers.

## 5. What happens if the server restarts at 10:59 and misses the 11:00 reminder job, and how a job queue helps
Because the cron job runs strictly in memory and only queries a one-hour window (23 to 24 hours ahead), missing the 11:00 run means events in that window are skipped and never match the 12:00 run. A persistent job queue (backed by Redis or PostgreSQL) stores scheduled jobs outside the process and executes missed or retried jobs once the server comes back up. Storing a `reminderSentAt` timestamp on each event also prevents missed windows or duplicate reminders.
