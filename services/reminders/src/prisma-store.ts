import { fromIsoDate, isUniqueViolation, toIsoDate, type PrismaClient } from '@subtracker/db';
import type { ReminderCandidate, ReminderStore } from './types.js';

export class PrismaReminderStore implements ReminderStore {
  constructor(private readonly prisma: PrismaClient) {}

  async activeSubscriptions(): Promise<ReminderCandidate[]> {
    // Fine for a portfolio-sized dataset. At scale, page through rows or pre-filter in SQL.
    const rows = await this.prisma.subscription.findMany({
      where: { active: true },
      include: { user: true },
    });
    return rows.map((row) => ({
      subscriptionId: row.id,
      name: row.name,
      amountCents: row.amountCents,
      currency: row.currency,
      cycle: { unit: row.cycleUnit, interval: row.cycleInterval },
      startDate: toIsoDate(row.startDate),
      remindDaysBefore: row.remindDaysBefore,
      userEmail: row.user.email,
      userTimeZone: row.user.timeZone,
    }));
  }

  async claim(subscriptionId: string, renewalDate: string): Promise<boolean> {
    try {
      await this.prisma.reminderLog.create({
        data: { subscriptionId, renewalDate: fromIsoDate(renewalDate) },
      });
      return true;
    } catch (error) {
      if (isUniqueViolation(error)) return false;
      throw error;
    }
  }

  async release(subscriptionId: string, renewalDate: string): Promise<void> {
    await this.prisma.reminderLog.deleteMany({
      where: { subscriptionId, renewalDate: fromIsoDate(renewalDate) },
    });
  }
}
