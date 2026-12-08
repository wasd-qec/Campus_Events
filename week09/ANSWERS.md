# Week 9: Explain It

## 1. Why does Prisma's `contains` stop SQL injection, when the hand-written query did not? What does the database receive in each case?

In the hand-written `$queryRawUnsafe` query, user input was concatenated directly into the SQL string, so PostgreSQL received a single SQL statement where characters like `'` and `OR '1'='1` became executable SQL syntax. With Prisma's `contains`, Prisma sends a parameterized query (`ILIKE $1`) separately from the parameter value (`%<search>%`). Because the database parses the SQL structure before binding `$1`, the search text is always treated strictly as data and can never alter the query logic.

## 2. The API has a `ValidationPipe` with `whitelist: true`. Why did it not stop the `role` field, and what change made it stop it?

`whitelist: true` (with `forbidNonWhitelisted: true`) only strips or rejects properties that are not decorated on the DTO class, and `RegisterDto` explicitly declared `role` with `@IsOptional()` and `@IsIn(['STUDENT', 'ORGANISER'])`, so `ValidationPipe` considered it allowed. Removing the `role` property from `RegisterDto` (and stopping `AuthService.register` from passing `dto.role`) made `ValidationPipe` reject any request containing `role` with `400 Bad Request`.

## 3. Our API takes the token from the `Authorization` header, not from a cookie. Why does that protect us from CSRF? What would we need if we moved the token to a cookie?

Browsers automatically attach cookies to cross-site requests (such as submitted forms or background fetches from an attacker's site), which is what makes CSRF possible. They never attach an `Authorization: Bearer` header automatically—frontend JavaScript has to read the token and add it explicitly, and an attacker's site cannot read your site's `localStorage` or set that header on your behalf. If we moved the token to a cookie, we would need `SameSite=Lax` or `SameSite=Strict` (plus `HttpOnly` and `Secure`) on the cookie and/or anti-CSRF tokens (or strict `Origin`/`Referer` checking) on state-changing requests.

## 4. The CORS test still gets a `200` from the evil origin. So what does CORS protect, and what does it not protect?

CORS is a browser-enforced policy that stops JavaScript running on an untrusted website (like `https://evil.example`) from reading responses from your API unless your server explicitly allows that origin in `Access-Control-Allow-Origin`. It does not stop non-browser clients (like `curl`, Postman, or scripts) from calling your API, and it does not replace authentication or authorization on the server. Because simple requests still reach the server and execute before the browser checks the response headers, CORS alone also does not stop side effects on unprotected endpoints.

## 5. Behind Nginx on the VPS every request comes from `127.0.0.1`. What happens to the rate limit, and how do you fix it?

By default, `@nestjs/throttler` keys limits by `req.ip`, which behind Nginx is always `127.0.0.1`, so every user shares the same 5-requests-per-minute bucket and one person (or attacker) hitting the limit locks out everyone else on the site. To fix it, configure Nginx to forward the real client address (`proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;` or `X-Real-IP`) and enable Express's trust proxy setting (`app.set('trust proxy', 1)` in NestJS via the Express adapter) so `req.ip` reflects the real client IP (and optionally configure `ThrottlerGuard` / `getTracker` if using a custom header).
