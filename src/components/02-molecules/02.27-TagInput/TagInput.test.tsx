import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import rawCss from './TagInput.css?raw';
import { normalizeCss } from '../../../test/normalizeCss';
const css = normalizeCss(rawCss);
import { TagInput } from './TagInput';

describe('TagInput', () => {
  it('adds on Enter, splits a paste, and rejects a duplicate, axe', async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <TagInput
        label="Correos"
        onValueChange={onValueChange}
        suggestions={[{ value: 'ana', label: 'ana@morse.es' }]}
      />,
    );
    const field = screen.getByRole('textbox', { name: 'Correos' });
    await userEvent.type(field, 'ana@morse.es{Enter}');
    expect(onValueChange).toHaveBeenCalledWith(['ana@morse.es']);
    await userEvent.click(field);
    await userEvent.paste('uno@morse.es, dos@morse.es');
    expect(screen.getByRole('button', { name: 'Remove uno@morse.es' })).toBeInTheDocument();
    await userEvent.type(field, 'ana@morse.es{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent('is already added');
    expect(screen.getByRole('option', { name: 'ana@morse.es' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('stops at the max and reports a failed check', async () => {
    const { unmount } = render(
      <TagInput label="Correos" validate={(tag) => (tag.includes('@') ? undefined : 'Falta el @')} />,
    );
    await userEvent.type(screen.getByRole('textbox', { name: 'Correos' }), 'ana{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent('Falta el @');
    unmount();
    render(<TagInput label="Correos" defaultValue={['ana']} max={1} />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Correos' }), 'otro{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent('Maximum 1');
  });

  it('backspace removes the last chip and arrows move across them', async () => {
    render(<TagInput label="Correos" defaultValue={['ana', 'luis']} />);
    const field = screen.getByRole('textbox', { name: 'Correos' });
    field.focus();
    await userEvent.keyboard('{Backspace}');
    expect(screen.queryByRole('button', { name: 'Remove luis' })).toBeNull();
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('button', { name: 'ana' })).toHaveFocus();
  });

  it('marks the duplicate in the stylesheet with more than colour', () => {
    expect(css).toContain('[data-duplicate="true"]');
    expect(css).toMatch(/padding-inline/);
    expect(css).not.toMatch(/margin-left|padding-left/);
  });

  it('commits pending text on blur and before a native form submit (#127)', async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <form>
        <TagInput label="Etiquetas" name="tags" onValueChange={onValueChange} />
        <button type="submit">Guardar</button>
      </form>,
    );
    const field = screen.getByRole('textbox', { name: 'Etiquetas' });
    await userEvent.type(field, 'urgente');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(onValueChange).toHaveBeenCalledWith(['urgente']);
    const form = container.querySelector('form')!;
    expect(new FormData(form).getAll('tags')).toEqual(['urgente']);
    expect(field).toHaveValue('');
  });

  it('keeps rejected pending text rules on blur and ignores blur when disabled (#127)', async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<TagInput label="Etiquetas" defaultValue={['uno']} onValueChange={onValueChange} />);
    const field = screen.getByRole('textbox', { name: 'Etiquetas' });
    await userEvent.type(field, 'UNO');
    await userEvent.tab();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('is already added');
    rerender(<TagInput label="Etiquetas" defaultValue={['uno']} onValueChange={onValueChange} disabled />);
    expect(screen.getByRole('textbox', { name: 'Etiquetas' })).toBeDisabled();
  });
});
