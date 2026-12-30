# Week 13 extra: explain it

2 to 4 sentences each.

1. `GET /books` sent 14 queries before B1 and 2 after. What is the N+1 problem? What happens to the number of
   queries when `pageSize` goes from 12 to 50, before and after your fix?

The N+1 problem happens when code runs 1 query to fetch a list of N records and then runs N separate queries inside a loop to fetch related data for each record (here, one query per book to get its author). Before B1, increasing `pageSize` from 12 to 50 increases the total queries from 14 (1 count + 1 page + 12 authors) to 52 (1 count + 1 page + 50 authors). After adding the `JOIN authors` in Query 2, the count stays constant at 2 queries (1 count + 1 joined page query) regardless of `pageSize`.

2. Q4 (`title LIKE '%moon%'`) did not get much faster with your indexes. Why not? And why not simply add an
   index on every column?

A normal B-tree index stores values in sorted order from left to right, so it can only jump directly to matches with a known prefix. Because `LIKE '%moon%'` starts with a `%` wildcard, SQLite cannot seek straight to matching titles and still has to scan every entry (in `books_title`, which is only somewhat smaller than the full table). Adding an index on every column slows down writes (`INSERT`, `UPDATE`, `DELETE`) because every index must be kept updated, and it increases disk and memory usage.

3. `/genres` has `public, max-age=86400`, `/books` has `no-cache` and `/reservations` has `private, no-store`.
   Explain each choice in one sentence. What could go wrong if `/reservations` had `max-age=86400`?

`/genres` uses `public, max-age=86400` because the genre list is public and almost never changes, so browsers and proxies can safely reuse it for a full day. `/books` uses `no-cache` because books are public but can be added or have their availability change at any time, so the browser may store a copy as long as it revalidates with the API via ETag (getting a `304 Not Modified` when unchanged). `/reservations` uses `private, no-store` because it holds personal student data that must never be cached by a shared proxy or stored on disk. If `/reservations` had `max-age=86400`, a student would see stale reservation data for up to a day, and shared devices or caches could expose one student's reservations to another user.

4. In the starter, Lighthouse did not complain about the search box (D4), and it never noticed the card that
   only worked with a mouse (D6). Why can a tool miss these? Name one more check that only a person can do.

Automated tools check static DOM rules, so they accept a `placeholder` as an accessible name on an input even though it disappears when typing, and they cannot infer that a `<div @click>` is meant to act as a navigation link rather than plain layout. Because tools only inspect structure rather than real interaction or meaning, they miss usability problems that depend on intent. A check only a person can do is verifying whether labels, headings, and alt text actually make sense in context, or walking through the full app using only a keyboard or screen reader.

5. Why does a single-page app need code to move the focus after a click on a link (D10), when a normal
   website with one HTML file per page does not?

On a normal multi-page site, clicking a link loads a brand-new HTML document, so the browser automatically updates the tab title and resets focus to the top of the new page. In a single-page app, JavaScript swaps out the view inside the same document without reloading, which leaves the tab title unchanged and strands focus on a link that no longer exists. Calling `nextTick(focusMainHeading)` after route changes restores that behavior by moving focus to the new page's `<h1>` once Vue finishes rendering it.
