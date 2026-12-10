import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { Select } from './Select';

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
