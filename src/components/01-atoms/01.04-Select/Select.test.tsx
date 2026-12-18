import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { Select } from './Select';
import { setCoarsePointer } from '../../../test/setup';

const options = [
  { value: 'es', label: 'España' },
  { value: 'fr', label: 'Francia', disabled: true },
  { value: 'it', label: 'Italia' },
  { value: 'pt', label: 'Portugal' },
];

describe('Select (own combobox, E5)', () => {
  it('exposes the combobox pattern and passes axe', async () => {
    const { container } = render(<Select label="País" options={options} />);
    const combo = screen.getByRole('combobox', { name: 'País' });
    expect(combo).toHaveAttribute('aria-haspopup', 'listbox');
    expect(combo).toHaveAttribute('aria-expanded', 'false');
    expect(combo).toHaveAttribute('aria-controls');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('keyboard: arrows skip disabled, Enter selects, Escape closes', async () => {
    const onValueChange = vi.fn();
    render(<Select label="País" options={options} onValueChange={onValueChange} />);
    const combo = screen.getByRole('combobox');
    combo.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(combo).toHaveAttribute('aria-expanded', 'true');
    expect(combo.getAttribute('aria-activedescendant')).toMatch(/opt-0$/);
    await userEvent.keyboard('{ArrowDown}');
    expect(combo.getAttribute('aria-activedescendant')).toMatch(/opt-2$/);
    await userEvent.keyboard('{End}');
    expect(combo.getAttribute('aria-activedescendant')).toMatch(/opt-3$/);
    await userEvent.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenCalledWith('pt');
    expect(combo).toHaveAttribute('aria-expanded', 'false');
    expect(combo).toHaveTextContent('Portugal');
    await userEvent.keyboard('{ArrowUp}{Escape}');
    expect(combo).toHaveAttribute('aria-expanded', 'false');
    expect(combo).toHaveTextContent('Portugal');
  });

  it('typeahead jumps to the matching option', async () => {
    render(<Select label="País" options={options} />);
    screen.getByRole('combobox').focus();
    await userEvent.keyboard('i');
    expect(screen.getByRole('combobox').getAttribute('aria-activedescendant')).toMatch(/opt-2$/);
  });

  it('Tab closes and keeps the value; mouse selects', async () => {
    render(<Select label="País" options={options} defaultValue="es" name="pais" />);
    const combo = screen.getByRole('combobox');
    combo.focus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await userEvent.tab();
    expect(combo).toHaveAttribute('aria-expanded', 'false');
    expect(combo).toHaveTextContent('España');
    combo.focus();
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.click(screen.getByRole('option', { name: /Italia/ }));
    expect(combo).toHaveTextContent('Italia');
    expect(document.querySelector('input[name="pais"]')).toHaveValue('it');
  });

  it('marks the selected option with aria-selected', async () => {
    render(<Select label="País" options={options} value="it" />);
    screen.getByRole('combobox').focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('option', { name: /Italia/ })).toHaveAttribute('aria-selected', 'true');
  });
});

const many = [
  'España',
  'Portugal',
  'Francia',
  'Alemania',
  'Italia',
  'México',
  'Argentina',
  'Chile',
  'Colombia',
  'Perú',
].map((label) => ({ value: label.slice(0, 2).toLowerCase(), label }));

describe('Select · searchable', () => {
  it('auto-enables from the threshold and filters, highlighting the match (accent-insensitive)', async () => {
    const { container } = render(<Select label="País" options={many} />);
    const trigger = screen.getByRole('combobox', { name: 'País' });
    trigger.focus();
    await userEvent.keyboard('{ArrowDown}');
    const search = screen.getByRole('combobox', { name: /Search/ });
    expect(search).toHaveFocus();
    await userEvent.type(search, 'esp');
    const opts = screen.getAllByRole('option');
    expect(opts).toHaveLength(1);
    expect(opts[0]).toHaveTextContent('España');
    expect(opts[0].querySelector('mark')).toHaveTextContent('Esp');
    expect(search.getAttribute('aria-activedescendant')).toBe(opts[0].id);
    expect(await axe(container.ownerDocument.body)).toHaveNoViolations();
  });

  it('keyboard in the filter: arrows move, Enter selects and returns focus to the trigger', async () => {
    const onValueChange = vi.fn();
    render(<Select label="País" options={many} searchable onValueChange={onValueChange} />);
    const trigger = screen.getByRole('combobox', { name: 'País' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(onValueChange).toHaveBeenCalledWith('po');
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('shows an empty state and Escape closes', async () => {
    render(<Select label="País" options={many} searchable />);
    const trigger = screen.getByRole('combobox', { name: 'País' });
    trigger.focus();
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('zzz');
    expect(screen.queryAllByRole('option')).toHaveLength(0);
    expect(screen.getAllByText('No results').some((n) => n.classList.contains('m-select-empty'))).toBe(true);
    await userEvent.keyboard('{Escape}');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();
  });

  it('searchable={false} keeps typeahead on the trigger', async () => {
    render(<Select label="País" options={many} searchable={false} />);
    screen.getByRole('combobox', { name: 'País' }).focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.queryByRole('combobox', { name: /Search/ })).toBeNull();
  });
});

describe('Select · native picker is opt-in', () => {
  it('stays our own listbox on touch by default (E5)', () => {
    setCoarsePointer(true);
    render(<Select label="País" options={options} />);
    const combo = screen.getByRole('combobox', { name: 'País' });
    expect(combo.tagName).toBe('BUTTON');
    expect(combo).toHaveAttribute('aria-haspopup', 'listbox');
  });

  it('native="touch" renders the OS <select> on coarse pointers only', () => {
    render(<Select label="País" options={options} native="touch" />);
    expect(screen.getByRole('combobox', { name: 'País' }).tagName).toBe('BUTTON');
  });

  it('native renders a native <select> with the same API', async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <Select label="País" options={options} name="pais" native onValueChange={onValueChange} />,
    );
    const native = screen.getByRole('combobox', { name: 'País' }) as HTMLSelectElement;
    expect(native.tagName).toBe('SELECT');
    await userEvent.selectOptions(native, 'it');
    expect(onValueChange).toHaveBeenCalledWith('it');
    expect(native).toHaveValue('it');
    expect(container.querySelector('.m-select')).toHaveAttribute('data-filled');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('native="touch" on a coarse pointer gives the OS picker', () => {
    setCoarsePointer(true);
    render(<Select label="País" options={options} native="touch" />);
    expect(screen.getByRole('combobox', { name: 'País' }).tagName).toBe('SELECT');
  });
});
