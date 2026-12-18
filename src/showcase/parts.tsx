import type { ReactNode } from 'react';
import { Text } from '../components/01-atoms';

export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="sc-section" id={id} aria-labelledby={`${id}-h`}>
      <Text variant="overline" as="h2" id={`${id}-h`}>
        {title}
      </Text>
      {children}
    </section>
  );
}

export const Row = ({ label, children }: { label?: string; children: ReactNode }) => (
  <div className="sc-row">
    {label && (
      <Text variant="caption" className="sc-row-label">
        {label}
      </Text>
    )}
    <div className="sc-row-items">{children}</div>
  </div>
);
