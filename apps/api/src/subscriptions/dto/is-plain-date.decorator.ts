import { isIsoDate } from '@subtracker/billing-core';
import { ValidateBy, type ValidationOptions } from 'class-validator';

/** A real calendar date as YYYY-MM-DD (rejects 2025-02-30, timestamps, etc.). */
export function IsPlainDate(options?: ValidationOptions): PropertyDecorator {
  return ValidateBy(
    {
      name: 'isPlainDate',
      validator: {
        validate: (value: unknown) => typeof value === 'string' && isIsoDate(value),
        defaultMessage: () => '$property must be a calendar date formatted YYYY-MM-DD',
      },
    },
    options,
  );
}
