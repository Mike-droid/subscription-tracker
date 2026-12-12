import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { Button, type ButtonProps } from './button';
import styles from './button.module.css';

export interface IconButtonProps extends Omit<ButtonProps, 'children' | 'aria-label'> {
  /** Accessible name, also shown as a tooltip. Required: the button has no visible text. */
  label: string;
  icon: ReactNode;
}

export function IconButton({
  label,
  icon,
  variant = 'secondary',
  className,
  ...props
}: IconButtonProps) {
  return (
    <Button
      variant={variant}
      aria-label={label}
      title={label}
      className={cx(styles.icon, className)}
      {...props}
    >
      {icon}
    </Button>
  );
}
