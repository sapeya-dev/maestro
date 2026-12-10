import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { Accordion } from './Accordion';

const items = [
  { id: 'a', title: '¿Cómo emito una factura?', content: 'Desde Proyectos → Facturas.' },
  { id: 'b', title: '¿Puedo anularla?', content: 'Sí, con una rectificativa.' },
  { id: 'c', title: 'Bloqueado', content: 'x', disabled: true },
];

describe('Accordion', () => {
  it('native disclosure with headings, passes axe', async () => {
    const { container } = render(<Accordion items={items} defaultOpen={['a']} />);
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(3);
    expect(container.querySelectorAll('details')[0]).toHaveAttribute('open');
    expect(await axe(container)).toHaveNoViolations();
  });

  // Enter/Space on <summary> is native browser behaviour (jsdom does not implement it; checked
  // in Chrome with Playwright). Here: tab order and toggling.
  it('keyboard: Tab reaches summaries but skips disabled ones; activation toggles', async () => {
    const onToggle = vi.fn();
    const { container } = render(<Accordion items={items} onToggle={onToggle} />);
    const details = container.querySelectorAll('details');
    await userEvent.tab();
    expect(details[0].querySelector('summary')).toHaveFocus();
    await userEvent.click(details[0].querySelector('summary')!);
    expect(details[0].open).toBe(true);
    await userEvent.tab();
    expect(details[1].querySelector('summary')).toHaveFocus();
    await userEvent.tab();
    expect(details[2].querySelector('summary')).not.toHaveFocus();
  });

  it('single: items share a name so the browser keeps one open', () => {
    const { container } = render(<Accordion items={items} type="single" />);
    const names = [...container.querySelectorAll('details')].map((d) => d.getAttribute('name'));
    expect(new Set(names).size).toBe(1);
    expect(names[0]).toBeTruthy();
  });

  it('disabled item does not open on click', async () => {
    const { container } = render(<Accordion items={items} />);
    await userEvent.click(screen.getByText('Bloqueado'));
    expect(container.querySelectorAll('details')[2].open).toBe(false);
  });
});
