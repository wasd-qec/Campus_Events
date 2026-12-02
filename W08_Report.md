# Week 8 Practice Report

## Part A: Database Setup & Migration

Commands run in `api/`:
```bash
docker compose up -d
npx prisma migrate reset
npx prisma db seed
```

Added to `api/prisma/migrations/20261130014419_add_users/migration.sql` (above `-- CreateEnum`):
```sql
DELETE FROM "Booking";
DELETE FROM "Event";
```

---

## Part B: Register, Login, and JWT Guard

### `api/src/auth/auth.service.ts`
```ts
  async register(dto: RegisterDto): Promise<PublicUser> {
    const email = dto.email.toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException('Email already registered');

    const passwordHash = await argon2.hash(dto.password);
    const user = await this.prisma.user.create({
      data: { email, name: dto.name, passwordHash },
    });
    return toPublicUser(user);
  }

  async login(dto: LoginDto): Promise<{ accessToken: string; user: PublicUser }> {
    const email = dto.email.toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !(await argon2.verify(user.passwordHash, dto.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload: JwtPayload = { sub: user.id, email: user.email, role: user.role };
    const accessToken = await this.jwt.signAsync(payload);
    return { accessToken, user: toPublicUser(user) };
  }
```

### `api/src/auth/jwt-auth.guard.ts`
```ts
    const header = request.headers.authorization;
    if (!header?.startsWith('Bearer ')) throw new UnauthorizedException();

    const token = header.slice('Bearer '.length).trim();
    if (!token) throw new UnauthorizedException();

    try {
      const payload = await this.jwt.verifyAsync<JwtPayload>(token);
      request.user = { id: payload.sub, email: payload.email, role: payload.role };
      return true;
    } catch {
      throw new UnauthorizedException();
    }
```

---

## Part C: Roles & Ownership Checks

### `api/src/auth/roles.ts`
```ts
    const request = context.switchToHttp().getRequest<{ user?: AuthUser }>();
    if (!request.user || !roles.includes(request.user.role)) {
      throw new ForbiddenException('You are not allowed to do this');
    }
    return true;
```

### `api/src/events/events.controller.ts`
```ts
  @Post() // 201 Created by default
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(['ORGANISER'])
  create(@Body() dto: CreateEventDto, @CurrentUser() user: AuthUser) {
    return this.events.create(dto, user);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(['ORGANISER'])
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEventDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.events.update(id, dto, user);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(['ORGANISER'])
  @HttpCode(204) // success, nothing to send back
```

### `api/src/events/events.service.ts`
```ts
    if (event.organiserId !== user.id) {
      throw new ForbiddenException('Only the organiser of this event can change it');
    }
    return event;
```

### `api/src/bookings/bookings.service.ts`
```ts
    if (booking.userId !== user.id) {
      throw new ForbiddenException('You can only cancel your own bookings');
    }
```

Commands run in `api/` (19 of 19 e2e tests passed, build succeeded):
```bash
npm run test:e2e
npm run build
```

---

## Part D: Vue App Integration

### `web/src/api/http.ts`
```ts
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers,
      },
```

### `web/src/stores/auth.ts`
```ts
  async function login(credentials: Credentials) {
    const res = await authApi.login(credentials);
    setToken(res.accessToken);
    user.value = res.user;
  }

  // Register, then log straight in with the same password
  async function register(input: RegisterInput) {
    await authApi.register(input);
    await login({ email: input.email, password: input.password });
  }

  function logout() {
    setToken(null);
    user.value = null;
  }
```

### `web/src/router/index.ts`
```ts
    const auth = useAuthStore();
    if (to.meta.requiresAuth && !auth.isLoggedIn) {
      return { name: "login", query: { redirect: to.fullPath } };
    }
    if (to.meta.organiserOnly && !auth.isOrganiser) {
```

Commands run in `web/` (41 of 41 tests passed, build succeeded):
```powershell
npm install
$env:NODE_OPTIONS="--no-experimental-webstorage"
npm test
npm run build
```
