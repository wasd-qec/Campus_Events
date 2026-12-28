# Week 10 Playwright — Explain It

## 1. Why create events through the API and book through the page in Part D?
Creating events through the API keeps setup fast, isolates each test with its own fresh event, and avoids re-testing the create-event form in every booking test. Booking through the page still tests the real user journey—form validation, HTTP calls, redirects, and UI updates—that API-only tests would completely skip.

## 2. One bug only a Playwright test can find that the Vue component tests miss
A CORS misconfiguration, a mismatched API URL or route path, or a broken auth header between the Vue app and the NestJS API can only be caught by Playwright because component tests mock the API layer. Component tests also skip real browser behavior such as native `confirm()` dialogs, `localStorage` persistence across reloads, and real database constraints like the unique booking-per-event rule.

## 3. Why `await expect(page).toHaveURL('/my-bookings')` is reliable when `expect(page.url()).toContain('/my-bookings')` is not
`page.url()` reads the URL once, synchronously right after clicking, so it fails whenever the API call and client-side navigation have not finished yet. `await expect(page).toHaveURL('/my-bookings')` is a web-first assertion that retries until the URL matches (up to the timeout).

## 4. Two causes when a test passes alone but fails in the full suite, and how to find which one
Two common causes are shared mutable state (for example, counting all events or reusing the same event/email while parallel workers create or modify data) and leftover side effects from another test that runs earlier in the same worker. You can diagnose it by running the suite with `--workers=1` to check for parallelism races, and using `--trace on` or the HTML report to inspect the exact DOM, network requests, and database state at the moment of failure.

## 5. What E2 proves and what it does not prove
E2 proves that the frontend handles a `409 Conflict` JSON response from the booking endpoint properly: it displays the server's error message in an alert and re-enables the `Book` button so the user can retry. It does not prove that the real NestJS API actually enforces seat capacity, returns that exact status code and payload format, or leaves the PostgreSQL database unchanged on a failed booking.
