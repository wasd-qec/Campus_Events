import { ArgumentsHost, Catch, HttpException } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { Prisma } from '../generated/prisma/client.js';
import { ConflictException } from '@nestjs/common';
import { NotFoundException } from '@nestjs/common';
// One place that turns known database errors into the same JSON as every other error:
//   { statusCode, message, error }
// Without it, a unique email that two people register at the same moment is a 500.
@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter extends BaseExceptionFilter {
  catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const http = toHttpException(exception);
    // Unknown codes fall through to Nest's default: a plain 500 (and a log line)
    super.catch(http ?? exception, host);
  }
}

export function toHttpException(
  e: Prisma.PrismaClientKnownRequestError,
): HttpException | undefined {
  switch (e.code) {
    case 'P2002':
      return new ConflictException('A record with that value already exist');
    case 'P2025':
      return new NotFoundException('Not found');
    case 'P2003':
      return new ConflictException('');
    default:
      return undefined
  }

  // TODO C1: P2002 (unique constraint) -> ConflictException,
  // P2025 (row not found) -> NotFoundException, P2003 (foreign key) -> ConflictException.
  // Any other code: return undefined (Nest answers 500).
}
