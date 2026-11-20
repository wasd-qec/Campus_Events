# Week 7 Practice: Explain It

### 1. Why does `Booking` have an `eventId` column but `Event` has no `bookingIds` column? Where is the “many” side of a 1-N relation stored?
In relational database design, tables store atomic values rather than variable-length arrays in individual columns. The "many" side (`Booking`) stores the foreign key (`eventId`) pointing to the primary key of the single parent record (`Event`). This enables an event to reference any number of bookings without changing the `Event` table structure.

### 2. `booked` repeats information we could compute with `COUNT` and `SUM` over bookings. Why keep it, and what must the code do so it never becomes wrong?
Storing `booked` directly on `Event` eliminates the need to run aggregate `SUM` or `COUNT` queries across the bookings table every time events are listed. To prevent data inconsistency, every creation or deletion of a booking must update the `booked` counter inside the same atomic database transaction.

### 3. What is the difference between `prisma migrate dev` and `prisma generate`? Which one changes the database?
`prisma migrate dev` generates SQL migration files and executes them against the database, altering the database schema. `prisma generate` reads the schema file and compiles the type-safe TypeScript Prisma Client in your project without touching the database. Therefore, only `prisma migrate dev` changes the database.

### 4. A page lists 20 events with their bookings. One version runs 1 query, another runs 21. Name the problem and show how `include` fixes it.
This is called the N+1 query problem, occurring when one query fetches the parent records and an additional query is fired for each child record in a loop. Adding `include: { bookings: true }` instructs Prisma to retrieve the events and their associated bookings in an optimized batch query instead of issuing separate queries per event.

### 5. Two students book the last seat at the same moment. Explain step by step why the read-check-update version can sell two seats and why the conditional `updateMany` cannot.
With read-check-update, both requests read the same remaining seat count concurrently in separate threads, both pass the JavaScript availability check, and both write an increment, resulting in an overbooked event. With conditional `updateMany`, the availability constraint is placed directly in the SQL `WHERE` clause under the database engine's row lock. The first request satisfies the condition and updates the row, while the second request immediately evaluates against the newly committed seat count, matches 0 rows, and triggers a conflict exception.
