import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { Text } from './Text';

describe('Text', () => {
  it('maps variants to semantic tags; as overrides the tag only', async () => {
    const { container } = render(
      <>
        <Text variant="title">Facturas</Text>
        <Text variant="title" as="h3">
          Otra
        </Text>
        <Text>Cuerpo</Text>
      </>,
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Facturas' })).toHaveAttribute('data-variant', 'title');
    expect(screen.getByRole('heading', { level: 3, name: 'Otra' })).toHaveAttribute('data-variant', 'title');
    expect(screen.getByText('Cuerpo').tagName).toBe('P');
    expect(await axe(container)).toHaveNoViolations();
  });
  it('tone, ink, tabular and truncate flags', () => {
    render(
      <>
        <Text tone="danger">E</Text>
        <Text tone="muted">M</Text>
        <Text tabular truncate>
          1
        </Text>
      </>,
    );
    expect(screen.getByText('E')).toHaveAttribute('data-tone', 'danger');
    expect(screen.getByText('M')).toHaveAttribute('data-ink', 'muted');
    expect(screen.getByText('1')).toHaveAttribute('data-tabular');
    expect(screen.getByText('1')).toHaveAttribute('data-truncate');
  });
});
