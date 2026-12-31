# Week 13 — Explain It

## 1. The N+1 problem in `GET /bookings`
The N+1 problem happens when code runs 1 query to load a list of rows and then N extra queries inside a loop—one per row—to fetch related data. With `LOG_QUERIES=true`, `findMine` sent `1` query for `bookings` plus `N` separate `SELECT` queries for each booking's event (so 5 queries for 4 bookings, or 11 for 10). Adding `include: { event: { select: { id: true, title: true, startsAt: true } } }` reduced it to 1 query regardless of how many bookings a user has.

## 2. `no-cache` vs `no-store` vs `max-age=31536000, immutable`
`no-cache` (`GET /events`, `GET /events/1`) lets the browser store a copy but forces it to revalidate with the server's `ETag` before reusing it, saving bandwidth with a `304 Not Modified` when nothing changed. `private, no-store` (`GET /bookings`, `GET /auth/me`) forbids browsers and shared proxies from caching personal data at all. `public, max-age=31536000, immutable` (`/uploads/<filename>`) tells browsers to reuse content-addressed or unique-name assets for a full year without contacting the server again.

## 3. Why not add an index on every column?
Every index speeds up matching reads but slows down `INSERT`, `UPDATE`, and `DELETE` operations because PostgreSQL must update each index on every write. Indexes also consume extra disk space and memory, so you should only index columns that are actually used in slow filters, joins, or sorting queries.

## 4. Two accessibility problems no automated tool can find
Automated tools like axe cannot judge whether an image's `alt` text is actually meaningful and accurate for the context, nor whether a heading order and link wording make sense to a human user. They also cannot catch broken keyboard journeys—such as awkward tab order, missing focus restoration, or confusing form flows—that you only discover by unplugging the mouse and testing with Tab, Enter, and Space.

## 5. Why a single-page app needs code to move focus after navigation
On a traditional multi-page site, loading a new HTML document automatically resets keyboard focus to the top of the new page and announces its `<title>` to screen readers. In a single-page app, the browser stays on the same document and Vue swaps DOM content in place, so focus stays stuck on the old link (or body) unless router code explicitly updates `document.title` and focuses the new page's `h1`.
