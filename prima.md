# Prisma Built-in Model Methods

Every model in `schema.prisma` (for example `User` -> `this.prisma.user`) has these built-in methods.

## Read

### `findUnique` / `findUniqueOrThrow`
Find a single record by `@id` or `@unique` field. Returns `null` if not found (`findUniqueOrThrow` throws an error instead).

```ts
const user = await this.prisma.user.findUnique({
  where: { email },
});
```

### `findFirst` / `findFirstOrThrow`
Find the first record matching any `where` filter (does not require a unique field).

```ts
const event = await this.prisma.event.findFirst({
  where: { category: 'talk' },
  orderBy: { startsAt: 'asc' },
});
```

### `findMany`
Return an array of matching records. Supports `where`, `orderBy`, `take`, `skip`, `select`, and `include`.

```ts
const events = await this.prisma.event.findMany({
  where: { organiserId: userId },
  orderBy: { startsAt: 'asc' },
});
```

### `count`
Count records matching a `where` filter.

```ts
const total = await this.prisma.booking.count({
  where: { eventId },
});
```

### `aggregate`
Compute ` _count`, `_sum`, `_avg`, `_min`, `_max` on numeric fields.

```ts
const stats = await this.prisma.booking.aggregate({
  where: { eventId },
  _sum: { seats: true },
});
```

### `groupBy`
Group rows by one or more fields and compute aggregates per group.

```ts
const byCategory = await this.prisma.event.groupBy({
  by: ['category'],
  _count: { id: true },
});
```

## Create

### `create`
Insert one record and return it.

```ts
const user = await this.prisma.user.create({
  data: { email, name: dto.name, passwordHash },
});
```

### `createMany` / `createManyAndReturn`
Insert multiple records in one query. `createMany` returns `{ count }`; `createManyAndReturn` returns the created rows.

```ts
await this.prisma.event.createMany({
  data: [/* ... */],
  skipDuplicates: true,
});
```

## Update

### `update`
Update one record by `@id` or `@unique` field. Throws if not found.

```ts
const updated = await this.prisma.event.update({
  where: { id: eventId },
  data: { title: dto.title },
});
```

### `updateMany`
Update all records matching `where`. Returns `{ count }`.

```ts
await this.prisma.event.updateMany({
  where: { organiserId: userId },
  data: { location: 'Main Hall' },
});
```

### `upsert`
Update a record if it exists, or create it if it does not.

```ts
const user = await this.prisma.user.upsert({
  where: { email },
  update: { name: dto.name },
  create: { email, name: dto.name, passwordHash },
});
```

## Delete

### `delete`
Delete one record by `@id` or `@unique` field. Throws if not found.

```ts
await this.prisma.booking.delete({
  where: { id: bookingId },
});
```

### `deleteMany`
Delete all records matching `where`. Returns `{ count }`.

```ts
await this.prisma.booking.deleteMany({
  where: { userId },
});
```
