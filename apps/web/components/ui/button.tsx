import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'danger-link';

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'border-primary bg-primary text-on-primary hover:enabled:border-primary-hover hover:enabled:bg-primary-hover',
  secondary:
    'border-border bg-surface text-text hover:enabled:bg-primary-soft hover:enabled:text-primary',
  'danger-link': 'border-0 bg-transparent p-0 text-danger hover:enabled:underline',
};

export interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant;
}

/** Native <button> with design-system styles. Defaults to type="button" (not "submit"). */
export function Button({ variant = 'primary', type = 'button', className, ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'cursor-pointer rounded-card border border-transparent px-3 py-1.5',
        'disabled:cursor-default disabled:opacity-60',
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}
