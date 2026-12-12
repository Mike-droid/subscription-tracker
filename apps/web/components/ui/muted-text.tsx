import type { ReactNode } from 'react';

/** Secondary text: empty states, loading messages, hints. */
export function MutedText({ children }: { children: ReactNode }) {
  return <p className="text-text-muted">{children}</p>;
}
