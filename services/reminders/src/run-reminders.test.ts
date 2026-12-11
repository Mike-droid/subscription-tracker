import { describe, expect, it } from 'vitest';
import { buildReminderEmail, runReminders } from './run-reminders.js';
import type { EmailMessage, Mailer, ReminderCandidate, ReminderStore } from './types.js';

const silent = { info: () => {}, error: () => {} };
const NOW = new Date('2025-03-10T12:00:00Z');

function candidate(overrides: Partial<ReminderCandidate> = {}): ReminderCandidate {
  return {
    subscriptionId: 'sub-1',
    name: 'Streaming',
    amountCents: 1599,
    currency: 'USD',
    cycle: { unit: 'month', interval: 1 },
    startDate: '2025-01-12', // renews 2025-03-12: 2 days after NOW
    remindDaysBefore: 3,
    userEmail: 'user@example.com',
    userTimeZone: 'UTC',
    ...overrides,
  };
}

class MemoryStore implements ReminderStore {
  readonly sent = new Set<string>();
  constructor(private readonly subs: ReminderCandidate[]) {}
  async activeSubscriptions() {
    return this.subs;
  }
  async claim(id: string, date: string) {
    const key = `${id}@${date}`;
    if (this.sent.has(key)) return false;
    this.sent.add(key);
    return true;
  }
  async release(id: string, date: string) {
    this.sent.delete(`${id}@${date}`);
  }
}

class FakeMailer implements Mailer {
  readonly outbox: EmailMessage[] = [];
  constructor(private readonly fail = false) {}
  async send(message: EmailMessage) {
    if (this.fail) throw new Error('SMTP down');
    this.outbox.push(message);
  }
}

describe('runReminders', () => {
  it('reminds inside the window and skips subscriptions renewing later', async () => {
    const store = new MemoryStore([
      candidate(),
      candidate({ subscriptionId: 'sub-2', startDate: '2025-01-20' }), // 10 days away
    ]);
    const mailer = new FakeMailer();

    const result = await runReminders(store, mailer, NOW, silent);

    expect(result).toEqual({ checked: 2, sent: 1, alreadySent: 0, failed: 0 });
    expect(mailer.outbox[0]).toMatchObject({
      to: 'user@example.com',
      subject: 'Streaming renews in 2 days ($15.99)',
    });
  });

  it('never sends the same reminder twice', async () => {
    const store = new MemoryStore([candidate()]);
    const mailer = new FakeMailer();

    await runReminders(store, mailer, NOW, silent);
    const second = await runReminders(store, mailer, NOW, silent);

    expect(second).toMatchObject({ sent: 0, alreadySent: 1 });
    expect(mailer.outbox).toHaveLength(1);
  });

  it('releases the claim when sending fails so the next run retries', async () => {
    const store = new MemoryStore([candidate()]);

    const failed = await runReminders(store, new FakeMailer(true), NOW, silent);
    const retried = await runReminders(store, new FakeMailer(), NOW, silent);

    expect(failed.failed).toBe(1);
    expect(retried.sent).toBe(1);
  });

  it("uses the user's timezone to decide what today is", async () => {
    // 02:00 UTC on Mar 10 is still Mar 9 in Mexico City: the renewal is 3 days away there.
    const early = new Date('2025-03-10T02:00:00Z');
    const mailer = new FakeMailer();
    await runReminders(
      new MemoryStore([candidate({ userTimeZone: 'America/Mexico_City' })]),
      mailer,
      early,
      silent,
    );
    expect(mailer.outbox[0]?.subject).toContain('in 3 days');
  });
});

describe('buildReminderEmail', () => {
  it('says today and tomorrow in plain words', () => {
    expect(buildReminderEmail(candidate(), '2025-03-10', 0).subject).toContain('renews today');
    expect(buildReminderEmail(candidate(), '2025-03-11', 1).subject).toContain('renews tomorrow');
  });
});
