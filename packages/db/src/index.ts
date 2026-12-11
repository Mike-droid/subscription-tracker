import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client.js';

export * from './generated/prisma/client.js';

/** Options for `new PrismaClient()`, using the node-postgres driver adapter. */
export function prismaClientOptions(connectionString = process.env.DATABASE_URL) {
  if (!connectionString) throw new Error('DATABASE_URL is not set');
  return { adapter: new PrismaPg({ connectionString }) };
}

export function createPrismaClient(connectionString?: string): PrismaClient {
  return new PrismaClient(prismaClientOptions(connectionString));
}

/** Postgres DATE columns come back as UTC-midnight Date objects. */
export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function fromIsoDate(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00.000Z`);
}

export function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002';
}
