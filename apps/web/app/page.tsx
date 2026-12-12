import { PageHeader } from '@/components/layout/page-header';
import { SubscriptionsDashboard } from '@/components/subscriptions/subscriptions-dashboard';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import styles from './page.module.css';

// Server Component: only the interactive leaves (ThemeToggle, SubscriptionsDashboard) are
// client components, so the static shell renders without waiting for JavaScript.
export default function HomePage() {
  return (
    <main className={styles.main}>
      <PageHeader title="Subscription Tracker" actions={<ThemeToggle />} />
      <SubscriptionsDashboard />
    </main>
  );
}
