import { createPrismaClient, fromIsoDate, type Prisma } from './index.js';

/** Idempotent demo data: a user plus a few subscriptions, some renewing within days. */
const prisma = createPrismaClient();
const email = process.env.DEMO_USER_EMAIL ?? 'demo@subtracker.local';

function shiftFromToday({ months = 0, days = 0 }): Date {
  const d = new Date();
  const utc = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, d.getUTCDate() + days),
  );
  return fromIsoDate(utc.toISOString().slice(0, 10));
}

async function main() {
  const user = await prisma.user.upsert({ where: { email }, update: {}, create: { email } });
  if ((await prisma.subscription.count({ where: { userId: user.id } })) > 0) {
    console.log(`Seed skipped: ${email} already has subscriptions`);
    return;
  }

  const demo: Omit<Prisma.SubscriptionCreateManyInput, 'userId'>[] = [
    {
      name: 'Streaming',
      amountCents: 1599,
      currency: 'USD',
      cycleUnit: 'month',
      startDate: shiftFromToday({ months: -5, days: 2 }),
    },
    {
      name: 'Music',
      amountCents: 1199,
      currency: 'USD',
      cycleUnit: 'month',
      startDate: shiftFromToday({ months: -14, days: 9 }),
    },
    {
      name: 'Cloud storage',
      amountCents: 9999,
      currency: 'USD',
      cycleUnit: 'year',
      startDate: shiftFromToday({ months: -11, days: 1 }),
      remindDaysBefore: 7,
    },
    {
      name: 'Gym',
      amountCents: 2500,
      currency: 'USD',
      cycleUnit: 'week',
      cycleInterval: 2,
      startDate: shiftFromToday({ days: -40 }),
    },
  ];
  await prisma.subscription.createMany({ data: demo.map((s) => ({ ...s, userId: user.id })) });
  console.log(`Seeded demo subscriptions for ${email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
