'use client';

import { CYCLE_UNITS } from '@subtracker/billing-core';
import { useState, type SubmitEvent } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldRow, Input, Select } from '@/components/ui/field';
import type { NewSubscription } from '@/lib/api';
import { errorMessage } from '@/lib/errors';
import { FIELDS, parseSubscriptionForm } from '@/lib/subscription-form';

export interface AddSubscriptionFormProps {
  /** Should reject with a readable message when saving fails; the form shows it. */
  onSubmit: (input: NewSubscription) => Promise<void>;
  /** Pre-filled first billing date (YYYY-MM-DD), usually today. */
  defaultStartDate?: string;
}

export function AddSubscriptionForm({ onSubmit, defaultStartDate = '' }: AddSubscriptionFormProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    setError(null);
    try {
      await onSubmit(parseSubscriptionForm(new FormData(form)));
      form.reset();
    } catch (e) {
      setError(errorMessage(e)); // keep the user's input so they can fix it
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <Alert>{error}</Alert>}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] items-end gap-3">
        <Field label="Name">
          <Input name={FIELDS.name} required maxLength={100} />
        </Field>
        <Field label="Price">
          <Input name={FIELDS.amount} type="number" min="0" step="0.01" required />
        </Field>
        <Field label="Currency">
          <Input name={FIELDS.currency} defaultValue="USD" pattern="[A-Za-z]{3}" required />
        </Field>
        <Field label="Every">
          <FieldRow>
            <Input
              name={FIELDS.cycleInterval}
              type="number"
              min="1"
              max="365"
              defaultValue="1"
              aria-label="Interval"
            />
            <Select name={FIELDS.cycleUnit} defaultValue="month" aria-label="Unit">
              {CYCLE_UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}(s)
                </option>
              ))}
            </Select>
          </FieldRow>
        </Field>
        <Field label="First billing date">
          <Input name={FIELDS.startDate} type="date" defaultValue={defaultStartDate} required />
        </Field>
        <Field label="Remind days before">
          <Input name={FIELDS.remindDaysBefore} type="number" min="0" max="60" defaultValue="3" />
        </Field>
        <Button type="submit" disabled={pending}>
          {pending ? 'Saving…' : 'Add'}
        </Button>
      </div>
    </form>
  );
}
