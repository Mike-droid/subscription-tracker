import preview from '../../.storybook/preview';
import { MonthlyTotal } from './monthly-total';

const meta = preview.meta({
  title: 'Subscriptions/MonthlyTotal',
  component: MonthlyTotal,
  tags: ['autodocs'],
  args: { totals: { USD: 9066 } },
});

export const SingleCurrency = meta.story({});

export const MultipleCurrencies = meta.story({ args: { totals: { USD: 9066, EUR: 999 } } });

export const NoSubscriptions = meta.story({ args: { totals: {} } });
