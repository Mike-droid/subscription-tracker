import { useId, type ReactNode } from 'react';

export interface SectionProps {
  title: ReactNode;
  children: ReactNode;
}

/** A titled page region; the heading names the region for assistive technology. */
export function Section({ title, children }: SectionProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="mt-9">
      <h2 id={headingId} className="mb-3 text-lg font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}
