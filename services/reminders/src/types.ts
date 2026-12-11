import type { BillingCycle, IsoDate } from '@subtracker/billing-core';

export interface ReminderCandidate {
  subscriptionId: string;
  name: string;
  amountCents: number;
  currency: string;
  cycle: BillingCycle;
  startDate: IsoDate;
  remindDaysBefore: number;
  userEmail: string;
  userTimeZone: string;
}

/** Persistence the job needs. Prisma in production, an in-memory fake in tests. */
export interface ReminderStore {
  activeSubscriptions(): Promise<ReminderCandidate[]>;
  /** Records the reminder; returns false if it was already sent for that renewal. */
  claim(subscriptionId: string, renewalDate: IsoDate): Promise<boolean>;
  /** Undoes a claim when sending fails, so the next run retries. */
  release(subscriptionId: string, renewalDate: IsoDate): Promise<void>;
}

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
}

export interface Mailer {
  send(message: EmailMessage): Promise<void>;
}
