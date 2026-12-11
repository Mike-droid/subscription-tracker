import { Injectable } from '@nestjs/common';
import type { User } from '@subtracker/db';
import { PrismaService } from '../prisma/prisma.service.js';

/**
 * Stand-in for authentication: every request acts as the demo user.
 *
 * Services only ever ask this class "who is calling?", so adding real auth later (e.g. a
 * Cognito JWT guard that puts the user on the request) only changes this file.
 */
@Injectable()
export class CurrentUserService {
  private demoUser?: Promise<User>;

  constructor(private readonly prisma: PrismaService) {}

  get(): Promise<User> {
    const email = process.env.DEMO_USER_EMAIL ?? 'demo@subtracker.local';
    this.demoUser ??= this.prisma.user
      .upsert({ where: { email }, update: {}, create: { email } })
      .catch((error: unknown) => {
        this.demoUser = undefined; // don't cache a failure
        throw error;
      });
    return this.demoUser;
  }
}
