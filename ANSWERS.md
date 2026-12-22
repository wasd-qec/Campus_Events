# Week 11 Answers

1. **Why do `findMany` and `count` run in one transaction? What could go wrong if they did not?**
   Running both queries in a single `$transaction` ensures they read a consistent snapshot of the database at the same moment. Without it, an event could be created or deleted between `findMany` and `count`, causing `total` to disagree with the returned `items` (for example, showing an extra empty page or undercounting results).

2. **A client sends `sort=passwordHash`. What would happen without the `@IsIn` check?**
   Without `@IsIn(SORT_FIELDS)`, the value would pass straight into Prisma's `orderBy: [{ [sort]: order }]`. Prisma would reject the unknown column with a runtime error (resulting in a `500 Internal Server Error`), and on a table that actually had a sensitive column, clients could infer its values from sort order.

3. **Name three ways to tell a file's type: the file name, the `Content-Type` header, the first bytes. Which can the client fake, and which does our API trust?**
   The client can easily fake both the file name (e.g., renaming a text file to `photo.png`) and the `Content-Type` header sent with the upload. Our API uses `ParseFilePipeBuilder`'s file type validator, which inspects the actual first bytes (magic bytes) of the uploaded file buffer to verify it is really a PNG, JPEG, or WebP.

4. **Why does the request logger not log request bodies or the `Authorization` header?**
   Request bodies can contain sensitive user data such as passwords, and the `Authorization` header contains the user's bearer JWT token. Logging them would expose credentials and active sessions in terminal output, log files, or monitoring services.

5. **The search box waits 300 ms before it asks the server, and the store ignores out-of-date answers. Describe the bug each one prevents.**
   Waiting 300 ms (debouncing) prevents sending a separate HTTP request on every single keystroke, which avoids unnecessary load on the API and database while the user is still typing. Ignoring out-of-date answers prevents a race condition where a slow response for an earlier search arrives after a faster response for the latest search and overwrites the screen with stale results.
