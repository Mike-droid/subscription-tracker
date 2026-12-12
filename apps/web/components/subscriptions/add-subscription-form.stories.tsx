import { expect, fn, waitFor } from 'storybook/test';
import preview from '../../.storybook/preview';
import { AddSubscriptionForm } from './add-subscription-form';

const meta = preview.meta({
  title: 'Subscriptions/AddSubscriptionForm',
  component: AddSubscriptionForm,
  tags: ['autodocs'],
  args: {
    onSubmit: fn(async () => {}),
    defaultStartDate: '2026-12-12',
  },
});

export const Default = meta.story({});

/** Fills the form and checks the payload sent to the API (price converted to cents). */
export const SubmitsParsedValues = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Name'), 'Streaming');
    await userEvent.type(canvas.getByLabelText('Price'), '15.99');
    await userEvent.click(canvas.getByRole('button', { name: 'Add' }));

    await expect(args.onSubmit).toHaveBeenCalledWith({
      name: 'Streaming',
      amountCents: 1599,
      currency: 'USD',
      cycleUnit: 'month',
      cycleInterval: 1,
      startDate: '2026-12-12',
      remindDaysBefore: 3,
    });
    // Cleared for the next entry after a successful save.
    await waitFor(() => expect(canvas.getByLabelText('Name')).toHaveValue(''));
  },
});

/** The API rejects the input: the message is shown and what the user typed is kept. */
export const ShowsServerError = meta.story({
  args: {
    onSubmit: fn(async () => {
      throw new Error('currency must be an ISO 4217 code such as USD');
    }),
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Name'), 'Streaming');
    await userEvent.type(canvas.getByLabelText('Price'), '15.99');
    await userEvent.click(canvas.getByRole('button', { name: 'Add' }));

    await expect(await canvas.findByRole('alert')).toHaveTextContent('ISO 4217');
    await expect(canvas.getByLabelText('Name')).toHaveValue('Streaming');
  },
});
