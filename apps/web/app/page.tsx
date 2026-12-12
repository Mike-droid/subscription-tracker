import { PageHeader } from '@/components/layout/page-header';
import { SubscriptionsDashboard } from '@/components/subscriptions/subscriptions-dashboard';
import { ThemeToggle } from '@/components/theme/theme-toggle';

// Server Component: only the interactive leaves (ThemeToggle, SubscriptionsDashboard) are
// client components, so the static shell renders without waiting for JavaScript.
export default function HomePage() {
  return (
    <main className="mx-auto max-w-240 px-5 pt-8 pb-16">
      <PageHeader title="Subscription Tracker" actions={<ThemeToggle />} />
      <SubscriptionsDashboard />
    </main>
  );
}
