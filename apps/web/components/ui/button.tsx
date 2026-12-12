import type { ComponentProps } from 'react';
import { cx } from '@/lib/cx';
import styles from './button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'danger-link';

export interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant;
}

/** Native <button> with design-system styles. Defaults to type="button" (not "submit"). */
export function Button({ variant = 'primary', type = 'button', className, ...props }: ButtonProps) {
  return (
    <button type={type} className={cx(styles.button, styles[variant], className)} {...props} />
  );
}
