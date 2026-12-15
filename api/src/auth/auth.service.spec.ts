import { Test } from '@nestjs/testing';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import argon2 from 'argon2';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';
import { createPrismaMock, type PrismaMock } from '../testing/prisma-mock.js';
import { aUser } from '../testing/fixtures.js';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: PrismaMock;
  let passwordHash: string;
  // A fake JwtService: we test our code, not the jsonwebtoken library
  const jwt = { signAsync: vi.fn().mockResolvedValue('signed.token.here') };

  beforeAll(async () => {
    passwordHash = await argon2.hash('student-pass');
  });

  beforeEach(async () => {
    prisma = createPrismaMock();
    jwt.signAsync.mockClear();
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwt },
      ],
    }).compile();
    service = moduleRef.get(AuthService);
  });

  it('can be created', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('stores a lower-case email and an argon2 hash, never the password', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockImplementation(
        async ({
          data,
        }: {
          data: { email: string; name: string; passwordHash: string };
        }) => aUser(data),
      );

      const result = await service.register({
        email: 'Dara@Example.EDU',
        name: 'Dara',
        password: 'student-pass',
      });

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'dara@example.edu' },
      });
      const createArg = prisma.user.create.mock.calls[0][0] as {
        data: { email: string; name: string; passwordHash: string };
      };
      expect(createArg.data.email).toBe('dara@example.edu');
      expect(createArg.data.passwordHash).not.toBe('student-pass');
      await expect(
        argon2.verify(createArg.data.passwordHash, 'student-pass'),
      ).resolves.toBe(true);
      expect(result).not.toHaveProperty('passwordHash');
    });

    it('409 if the email is taken, in any letter case', async () => {
      prisma.user.findUnique.mockResolvedValue(aUser());

      await expect(
        service.register({
          email: 'DARA@EXAMPLE.EDU',
          name: 'Dara',
          password: 'student-pass',
        }),
      ).rejects.toThrow(ConflictException);
      expect(prisma.user.create).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('signs a token with the user id as `sub`, and returns the user without the hash', async () => {
      prisma.user.findUnique.mockResolvedValue(
        aUser({
          id: 3,
          email: 'dara@example.edu',
          role: 'STUDENT',
          passwordHash,
        }),
      );

      const result = await service.login({
        email: 'DARA@example.edu',
        password: 'student-pass',
      });

      expect(jwt.signAsync).toHaveBeenCalledWith({
        sub: 3,
        email: 'dara@example.edu',
        role: 'STUDENT',
      });
      expect(result.accessToken).toBe('signed.token.here');
      expect(result.user).not.toHaveProperty('passwordHash');
    });

    it('the same 401 for a wrong password and for an unknown email', async () => {
      prisma.user.findUnique.mockResolvedValue(aUser({ passwordHash }));
      let wrongPassErr: unknown;
      try {
        await service.login({
          email: 'dara@example.edu',
          password: 'wrong-pass',
        });
      } catch (err) {
        wrongPassErr = err;
      }

      prisma.user.findUnique.mockResolvedValue(null);
      let unknownEmailErr: unknown;
      try {
        await service.login({
          email: 'nobody@example.edu',
          password: 'student-pass',
        });
      } catch (err) {
        unknownEmailErr = err;
      }

      expect(wrongPassErr).toBeInstanceOf(UnauthorizedException);
      expect(unknownEmailErr).toBeInstanceOf(UnauthorizedException);
      expect((wrongPassErr as UnauthorizedException).message).toBe(
        (unknownEmailErr as UnauthorizedException).message,
      );
    });
  });

  describe('me', () => {
    it('returns the user without the hash', async () => {
      prisma.user.findUnique.mockResolvedValue(aUser({ id: 3, passwordHash }));

      const result = await service.me(3);

      expect(result.id).toBe(3);
      expect(result).not.toHaveProperty('passwordHash');
    });

    it('401 if the account was deleted after the token was issued', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.me(3)).rejects.toThrow(UnauthorizedException);
    });
  });
});
