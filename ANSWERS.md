# Week 10 Answers

## 1. Two bugs unit tests with a fake `PrismaService` can never find, and what finds them

Unit tests with a mocked `PrismaService` cannot catch missing database constraints or migrations—for example, forgetting `@@unique([userId, eventId])` in `schema.prisma`—because the fake returns whatever the test tells it to without talking to PostgreSQL. They also cannot catch real database concurrency issues or HTTP wiring bugs like wrong controller routes, missing guards, or DTO validation mismatches. End-to-end (e2e) tests running against a real PostgreSQL database and the full NestJS HTTP pipeline find both kinds of bugs.

## 2. Why e2e tests use their own database, reset before every test, and run one file at a time

E2E tests use their own database so wiping and seeding test data never destroys your development database. Resetting and re-seeding before every test guarantees each test starts from a known, isolated state so tests never affect one another regardless of run order. Running one file at a time prevents parallel test files from resetting or mutating the shared test database underneath each other.

## 3. Why "find a booking first, then create one" fails on a double click, when the unique constraint does not

With "find first, then create", both concurrent requests can run their `findUnique` query at the same moment, both see no existing booking, and both proceed to insert—a classic check-then-act race condition. A `@@unique([userId, eventId])` constraint is enforced atomically inside PostgreSQL at write time, so one `INSERT` succeeds and the other is rejected with `P2002`.

## 4. Does 100% coverage mean a service has no bugs?

No, 100% line coverage only shows that every line ran during tests, not that every edge case, condition, or requirement is checked properly. For example, changing `lte` to `lt` in `BookingsService.create` (`booked: { lt: event.capacity - dto.seats }`) still executes the exact same lines and can keep 100% coverage, yet it silently rejects valid bookings for the last available seat.

## 5. Why check what the app sent to the API and what the user sees instead of component variables

Checking rendered DOM output (text, roles, form fields) and the actual `fetch` requests verifies the real behavior the user and backend depend on, rather than internal variable names or ref structure. If you refactor the component's internal refs or computed properties without changing behavior, user-facing tests keep passing while still catching template, routing, and API payload bugs.
