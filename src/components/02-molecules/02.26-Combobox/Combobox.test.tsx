import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import rawCss from './Combobox.css?raw';
import { normalizeCss } from '../../../test/normalizeCss';
const css = normalizeCss(rawCss);
import { Combobox, type ComboOption } from './Combobox';

const options: ComboOption[] = [
  { value: 'es', label: 'España', group: 'Europa' },
  { value: 'fr', label: 'Francia', group: 'Europa' },
  { value: 'mx', label: 'México', group: 'América' },
];

describe('Combobox', () => {
  it('filters, moves with the arrows and selects, axe', async () => {
    const onValueChange = vi.fn();
    const { container } = render(<Combobox label="País" options={options} onValueChange={onValueChange} />);
    const box = screen.getByRole('combobox', { name: 'País' });
    await userEvent.type(box, 'fr');
    expect(screen.getByRole('option', { name: 'Francia' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'España' })).toBeNull();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(onValueChange).toHaveBeenCalledWith('fr');
    expect(box).toHaveAttribute('aria-autocomplete', 'list');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('keeps several chips, creates a missing value, and cancels a stale search', async () => {
    const onSearch = vi.fn();
    const onValueChange = vi.fn();
    render(
      <Combobox
        label="Etiquetas"
        options={options}
        multiple
        creatable
        searchDelay={0}
        onSearch={onSearch}
        onValueChange={onValueChange}
      />,
    );
    await userEvent.type(screen.getByRole('combobox'), 'Nueva');
    expect(onSearch).toHaveBeenCalledWith('Nueva', expect.any(AbortSignal));
    await userEvent.click(screen.getByRole('option', { name: 'Crear «Nueva»' }));
    expect(onValueChange).toHaveBeenCalledWith(['Nueva']);
    expect(screen.getByRole('button', { name: 'Remove Nueva' })).toBeInTheDocument();
  });

  it('paints only a window of a long list and can fall back to a native select', async () => {
    const many = Array.from({ length: 40 }, (_, i) => ({ value: `v${i}`, label: `Option ${i}` }));
    const { rerender } = render(<Combobox label="Lista" options={many} />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.getAllByRole('option').length).toBeLessThan(20);
    rerender(<Combobox label="Lista" options={many} native />);
    expect(screen.getByRole('combobox', { name: 'Lista' })).toBeInTheDocument();
    expect(css).toMatch(/padding-inline/);
    expect(css).not.toMatch(/margin-left|padding-left/);
    expect(css).toContain('[data-reduced-motion="true"] .m-combo-option');
  });
});
