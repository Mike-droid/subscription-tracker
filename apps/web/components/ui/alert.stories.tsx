import preview from '../../.storybook/preview';
import { Alert } from './alert';

const meta = preview.meta({
  title: 'UI/Alert',
  component: Alert,
  tags: ['autodocs'],
  args: { children: 'currency must be an ISO 4217 code such as USD' },
});

export const Default = meta.story({});
