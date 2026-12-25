import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import rawCss from './Combobox.css?raw';
import { normalizeCss } from '../../../test/normalizeCss';
const css = normalizeCss(rawCss);
import { Combobox, type ComboOption } from './Combobox';
import { LocaleProvider } from '../../../i18n';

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
    await userEvent.click(screen.getByRole('option', { name: 'Create “Nueva”' }));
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
  it('labels the create option from the locale catalog (#117)', async () => {
    const options2 = [{ value: 'es', label: 'España' }];
    const view = render(<Combobox label="Country" options={options2} creatable />);
    await userEvent.type(screen.getByRole('combobox'), 'Nueva');
    expect(screen.getByRole('option', { name: 'Create “Nueva”' })).toBeInTheDocument();
    view.unmount();

    render(
      <LocaleProvider locale="es">
        <Combobox label="País" options={options2} creatable />
      </LocaleProvider>,
    );
    await userEvent.type(screen.getByRole('combobox'), 'Nueva');
    expect(screen.getByRole('option', { name: 'Crear «Nueva»' })).toBeInTheDocument();
    await userEvent.keyboard('{Enter}');
  });
});

describe('Combobox selection display and dismissal (#122)', () => {
  const clients: ComboOption[] = [
    { value: 'c1', label: 'Acme SL' },
    { value: 'c2', label: 'Beta SA' },
  ];

  it('shows the label of a default or controlled selection while closed', () => {
    const view = render(<Combobox label="Cliente" options={clients} defaultValue="c2" />);
    expect(screen.getByRole('combobox', { name: 'Cliente' })).toHaveValue('Beta SA');
    view.rerender(<Combobox label="Cliente" options={clients} value="c1" />);
    expect(screen.getByRole('combobox', { name: 'Cliente' })).toHaveValue('Acme SL');
  });

  it('shows the picked label, and restores it when closed without choosing', async () => {
    render(
      <>
        <Combobox label="Cliente" options={clients} />
        <button type="button">Fuera</button>
      </>,
    );
    const box = screen.getByRole('combobox', { name: 'Cliente' });
    await userEvent.click(box);
    await userEvent.click(screen.getByRole('option', { name: 'Acme SL' }));
    expect(box).toHaveValue('Acme SL');
    expect(box).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(box);
    expect(box).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('zz');
    await userEvent.keyboard('{Escape}');
    expect(box).toHaveValue('Acme SL');
  });

  it('closes the list on outside pointer down and on Tab', async () => {
    render(
      <>
        <Combobox label="Cliente" options={clients} />
        <button type="button">Fuera</button>
      </>,
    );
    const box = screen.getByRole('combobox', { name: 'Cliente' });
    await userEvent.click(box);
    expect(box).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Fuera' }));
    expect(box).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(box);
    expect(box).toHaveAttribute('aria-expanded', 'true');
    await userEvent.tab();
    expect(box).toHaveAttribute('aria-expanded', 'false');
  });

  it('shows option labels, not values, in multiple-mode chips', () => {
    render(<Combobox label="Clientes" options={clients} multiple defaultValue={['c1']} />);
    expect(screen.getByRole('button', { name: 'Remove Acme SL' })).toBeInTheDocument();
    expect(screen.queryByText('c1')).toBeNull();
  });
  it('keeps the active option rendered when arrowing past the virtual window (#139)', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const many = Array.from({ length: 20 }, (_, i) => ({ value: 'o' + i, label: 'Option ' + i }));
    render(<Combobox label="Many" options={many} onValueChange={onValueChange} />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    for (let i = 0; i < 11; i++) await user.keyboard('{ArrowDown}');
    const activeId = input.getAttribute('aria-activedescendant');
    expect(activeId).toBeTruthy();
    const active = document.getElementById(activeId!);
    expect(active).not.toBeNull();
    expect(active).toHaveTextContent('Option 11');
    for (let i = 0; i < 11; i++) await user.keyboard('{ArrowUp}');
    const backId = input.getAttribute('aria-activedescendant');
    expect(document.getElementById(backId!)).toHaveTextContent('Option 0');
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(onValueChange).toHaveBeenCalledWith('o2');
  });
});

describe('Combobox arrow keys on a closed list (#209)', () => {
  const options = [
    { value: 'a', label: 'Alpha' },
    { value: 'b', label: 'Beta' },
    { value: 'c', label: 'Gamma' },
  ];
  const activeLabel = (input: HTMLElement) => {
    const id = input.getAttribute('aria-activedescendant');
    return id ? document.getElementById(id)?.textContent : null;
  };

  it('ArrowDown reopens on the first option and then moves one at a time', async () => {
    const user = userEvent.setup();
    render(<Combobox label="Pick" options={options} />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.keyboard('{Escape}');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    await user.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(activeLabel(input)).toBe('Alpha');
    await user.keyboard('{ArrowDown}');
    expect(activeLabel(input)).toBe('Beta');
  });

  it('ArrowUp reopens on the last option when nothing is selected', async () => {
    const user = userEvent.setup();
    render(<Combobox label="Pick" options={options} />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.keyboard('{Escape}{ArrowUp}');
    expect(activeLabel(input)).toBe('Gamma');
  });

  it('reopens on the selected option', async () => {
    const user = userEvent.setup();
    render(<Combobox label="Pick" options={options} defaultValue="b" />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.keyboard('{Escape}{ArrowDown}');
    expect(activeLabel(input)).toBe('Beta');
  });
});
