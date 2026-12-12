import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Joins class names and resolves Tailwind conflicts, last one wins:
 * cn('px-3 bg-primary', isGhost && 'bg-transparent') -> 'px-3 bg-transparent'.
 * Lets callers override a component's default classes through its className prop.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
