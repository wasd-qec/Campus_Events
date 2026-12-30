# Week 13 extra: my numbers

Fill in "Before" in Part A, and "After" in Part E.

| What | How | Before | After |
| --- | --- | --- | --- |
| SQL queries for one `GET /books` | `X-Query-Count` header (DevTools, Network, Headers) | 14 | 2 |
| Q1 time, plan | `npm run explain` in `api/` | 4.85 ms, SCAN books | 0.14 ms, SEARCH books USING COVERING INDEX books_genre_title (genre=?) |
| Q2 time, plan | `npm run explain` | 4.74 ms, SCAN books; USE TEMP B-TREE FOR ORDER BY | 0.02 ms, SCAN books USING COVERING INDEX books_title |
| Q3 time, plan | `npm run explain` | 5.25 ms, SCAN books; USE TEMP B-TREE FOR ORDER BY | 0.02 ms, SEARCH books USING COVERING INDEX books_genre_title (genre=?) |
| Q4 time, plan | `npm run explain` | 6.55 ms, SCAN books | 2.70 ms, SCAN books USING COVERING INDEX books_title |
| Bytes of `GET /books?pageSize=50` | `curl` with `Accept-Encoding: gzip` (handout, Part A) | 7861 B (plain: 7861 B) | 1352 B (plain: 7861 B) |
| First download: `index-….js` | `npm run build` in `web/` (size and gzip size) | 349.30 kB (gzip: 60.14 kB) | 102.06 kB (gzip: 39.35 kB) (+ lazy HelpPage: 249.58 kB / gzip: 20.42 kB) |
| List page: Performance / Accessibility / Best practices / SEO | Lighthouse, Desktop | 100 / 80 / 100 / 83 | 100 / 100 / 100 / 100 |
| List page: LCP / CLS | Lighthouse, Desktop | 0.4 s / 0 | 0.4 s / 0 |
| Book page (`/books/1`): the 4 scores | Lighthouse, Desktop | 100 / 90 / 100 / 92 | 100 / 100 / 100 / 100 |

Problems Lighthouse showed on the list page (Part A):

1. Accessibility: `color-contrast` (background and foreground colors do not have sufficient contrast ratio).
2. Accessibility: `heading-order` (heading elements are not in a sequentially-descending order).
3. Accessibility: `html-has-lang` (`<html>` element does not have a `[lang]` attribute).
4. Accessibility & SEO: `image-alt` (image elements do not have `[alt]` attributes).
5. Accessibility: `select-name` (select elements do not have associated label elements).
6. SEO: `meta-description` (document does not have a meta description).

Problems that only the keyboard test showed (Part E):

1. Missing visible focus indicator: `:focus { outline: none; }` hid where focus was while tabbing before D7b.
2. Unreachable book cards: cards used `<div @click>` instead of `<RouterLink>`, so Tab skipped them and Enter did not open a book before D6.
3. Lost focus after SPA navigation: after opening a book page, focus stayed stranded instead of moving to the new `<h1>` before D10b. (Verified by code and unit tests; manual browser Tab/Shift+Tab/Enter/Space and 200% zoom pass left to double-check visually.)
