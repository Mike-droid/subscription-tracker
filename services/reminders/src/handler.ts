import { createPrismaClient } from '@subtracker/db';
import { PrismaReminderStore } from './prisma-store.js';
import { runReminders, type ReminderRunResult } from './run-reminders.js';
import { SmtpMailer } from './smtp-mailer.js';

/**
 * Entry point with the AWS Lambda handler shape, so it can later run on an EventBridge
 * schedule unchanged. Locally, local.ts calls it once.
 */
export async function handler(): Promise<ReminderRunResult> {
  const prisma = createPrismaClient();
  try {
    return await runReminders(new PrismaReminderStore(prisma), new SmtpMailer());
  } finally {
    await prisma.$disconnect();
  }
}
