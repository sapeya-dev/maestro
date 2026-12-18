import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { Card } from './Card';
import { CardStack } from './CardStack';

describe('CardStack', () => {
  it('is a named group, indexes each card from the top and reserves the fan space, and passes axe', async () => {
    const { container } = render(
      <CardStack label="Facturas recientes">
        <Card title="F-118" />
        <Card title="F-117" />
        <Card title="F-116" />
      </CardStack>,
    );
    const group = screen.getByRole('group', { name: 'Facturas recientes' });
    expect(group.style.getPropertyValue('--n')).toBe('3');
    const items = group.querySelectorAll('.m-cardstack-item');
    expect(items).toHaveLength(3);
    expect((items[2] as HTMLElement).style.getPropertyValue('--i')).toBe('2');
    expect(screen.getAllByRole('heading')).toHaveLength(3);
    expect(await axe(container)).toHaveNoViolations();
  });
});
