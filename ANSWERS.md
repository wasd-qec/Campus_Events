# Week 8 Practice — Answers

## 1. 401 vs 403 on the Campus Events API
A `POST /events` request with no `Authorization` header (or an invalid/expired token) returns `401 Unauthorized` from `JwtAuthGuard`. A `POST /events` request with a valid `STUDENT` token (or `DELETE /events/:id` by an `ORGANISER` who does not own that event) returns `403 Forbidden` from `RolesGuard` or `EventsService.findOwned`. `401` means the API does not know who you are (missing or invalid credentials), whereas `403` means you are logged in but lack the role or ownership required for that action.

## 2. Leaked `passwordHash` vs unsalted SHA-256
Even with Dara's `passwordHash`, an attacker cannot log in because `argon2` is a slow, memory-hard one-way hash with a random salt, making brute-force guessing expensive and precomputed lookup tables useless. If unsalted SHA-256 had been used instead, hashing is extremely fast and identical passwords produce identical hashes, allowing attackers to crack passwords rapidly or look them up immediately in rainbow tables.

## 3. Tampering with `"role"` in the JWT payload
`const payload = await this.jwt.verifyAsync<JwtPayload>(token);` in `api/src/auth/jwt-auth.guard.ts` refuses the modified token and triggers `UnauthorizedException` (`401`). A JWT's signature is generated using `JWT_SECRET` over the original header and payload, so editing `"role"` from `"STUDENT"` to `"ORGANISER"` without `JWT_SECRET` breaks signature verification.

## 4. Why the API must check the role again
The Vue router guard in `web/src/router/index.ts` only controls navigation in the browser and can be bypassed by calling the API directly with `curl`, Postman, or edited client-side code. The API is the server-side security boundary and must enforce authentication, roles, and ownership on every request.

## 5. `localStorage` token vs `httpOnly` cookie
If an attacker exploits an XSS vulnerability, injected JavaScript can read `localStorage` and steal the JWT to impersonate the user from any machine. Storing the token in an `httpOnly` cookie blocks JavaScript from reading the token value directly, preventing token theft via XSS (though CSRF protections such as `SameSite` or CSRF tokens are then needed).
