import { daysBetween, formatMoney, nextRenewal, todayIn } from '@subtracker/billing-core';
import type { EmailMessage, Mailer, ReminderCandidate, ReminderStore } from './types.js';

export interface ReminderRunResult {
  checked: number;
  sent: number;
  alreadySent: number;
  failed: number;
}

export function buildReminderEmail(
  sub: ReminderCandidate,
  renewalDate: string,
  daysLeft: number,
): EmailMessage {
  const when = daysLeft === 0 ? 'today' : daysLeft === 1 ? 'tomorrow' : `in ${daysLeft} days`;
  const price = formatMoney(sub.amountCents, sub.currency);
  return {
    to: sub.userEmail,
    subject: `${sub.name} renews ${when} (${price})`,
    text: [
      `Your ${sub.name} subscription renews ${when}, on ${renewalDate}, for ${price}.`,
      '',
      'If you no longer use it, now is a good time to cancel.',
    ].join('\n'),
  };
}

/**
 * Sends one reminder per subscription renewal that falls inside its reminder window.
 *
 * Anything inside the window (not just exactly N days before) is eligible, and the store
 * dedupes by (subscription, renewal date). So a missed daily run catches up on the next one,
 * and running twice never double-sends.
 */
export async function runReminders(
  store: ReminderStore,
  mailer: Mailer,
  now: Date = new Date(),
  log: Pick<Console, 'info' | 'error'> = console,
): Promise<ReminderRunResult> {
  const result: ReminderRunResult = { checked: 0, sent: 0, alreadySent: 0, failed: 0 };

  for (const sub of await store.activeSubscriptions()) {
    result.checked++;
    const today = todayIn(sub.userTimeZone, now);
    const renewal = nextRenewal(sub.startDate, sub.cycle, today);
    const daysLeft = daysBetween(today, renewal);
    if (daysLeft > sub.remindDaysBefore) continue;

    if (!(await store.claim(sub.subscriptionId, renewal))) {
      result.alreadySent++;
      continue;
    }
    try {
      await mailer.send(buildReminderEmail(sub, renewal, daysLeft));
      result.sent++;
      log.info(`Reminded ${sub.userEmail}: ${sub.name} renews ${renewal}`);
    } catch (error) {
      result.failed++;
      log.error(`Failed to remind ${sub.userEmail} about ${sub.name}`, error);
      await store.release(sub.subscriptionId, renewal);
    }
  }
  return result;
}
