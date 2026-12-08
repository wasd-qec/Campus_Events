## A.1 Search

- **`GET /events?search=' OR '1'='1`**: All **6** seeded events come back. Splicing `search` into `title ILIKE '%${search}%'` turns it into `title ILIKE '%' OR '1'='1%'`, and `ILIKE '%'` matches every row.
- **`GET /events?search=x'); DROP TABLE "Event"; --`**: Returns a `500` JSON error containing `message` and `stack`, exposing that the server uses Prisma/PostgreSQL along with internal file paths and stack traces.

## A.2 Register

- **`POST /auth/register` with `"role": "ORGANISER"`**: Anyone can self-assign the `ORGANISER` role on registration, log in with `POST /auth/login`, and create events via `POST /events` (`201 Created`).

## A.3 Bookings

- **`GET /bookings/<id>` as `club@example.edu`**: Returns `200 OK` with Dara's booking instead of `403 Forbidden`, because `BookingsService.findOne` ignores `_user` and never checks `booking.userId !== user.id` (any logged-in user can read anyone else's booking by ID).

## A.4 Who am I

- **`GET /auth/me`**: Returns the full database `User` object including `passwordHash`, because `AuthService.me` returns the raw Prisma record instead of passing it through `toPublicUser`.

## A.5 Description

- **Stored XSS on event detail page**: Saving `Hello <img src=x onerror="alert(document.cookie)">` as an event description causes an `alert` popup in the browser when anyone opens the event page, because `EventDetailPage.vue` renders `event.description` with `v-html` instead of escaped text (`{{ event.description }}`).

## A.6 Headers

- **`GET /events` response headers**: Sends `X-Powered-By: Express`, revealing the server framework, and is missing standard security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Content-Security-Policy`, `Strict-Transport-Security`, `Referrer-Policy`).

## A.7 CORS

- **`GET /events` with `Origin: https://evil.example`**: Returns `Access-Control-Allow-Origin: https://evil.example` and `Access-Control-Allow-Credentials: true`, because `setup.ts` sets `origin: true` instead of restricting CORS to the frontend's origin, allowing untrusted websites to read API responses from a user's browser.

## A.8 Passwords

- **20 wrong logins in a row (`POST /auth/login` for Dara)**: All 20 requests return `401 Unauthorized`; nothing stops or rate-limits (`429 Too Many Requests`) repeated brute-force login attempts.

## A.9–10 Code Reading

- **`api/src/auth/jwt-options.ts`**: Fell back to the weak hardcoded secret `'secret'` whenever `JWT_SECRET` was missing and did not enforce a minimum length (32 characters), allowing anyone who knows or guesses the secret to forge valid JWTs.
- **`api/src/setup.ts`**: Registered `AllExceptionsFilter` (which exposed raw `err.message` and `err.stack` on `500` errors), omitted `helmet()` security headers, and configured `enableCors({ origin: true, credentials: true })` so any origin was echoed back and allowed to read responses.
