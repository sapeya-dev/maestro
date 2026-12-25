import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../test/axe';
import { Combobox } from './02.26-Combobox/Combobox';
import { DatePicker, DateRangePicker } from './02.23-DatePicker/DatePicker';
import { TagInput } from './02.27-TagInput/TagInput';
import { FileUpload } from './02.24-FileUpload/FileUpload';

const options = [
  { value: 'es', label: 'España' },
  { value: 'fr', label: 'Francia' },
];

function submitted(form: HTMLElement) {
  return [...new FormData(form as HTMLFormElement).entries()];
}

describe('disabled form molecules and native submission (#114)', () => {
  it('Combobox: disabled input cannot be focused or opened, and passes axe', async () => {
    const user = userEvent.setup();
    const { container } = render(<Combobox label="País" options={options} disabled />);
    const input = screen.getByRole('combobox', { name: 'País' });
    expect(input).toBeDisabled();
    await user.tab();
    expect(input).not.toHaveFocus();
    await user.click(input);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(container.querySelector('.m-combo')).toHaveAttribute('data-disabled', 'true');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Combobox: name submits the value, multiple submits each value, disabled submits nothing', () => {
    const { rerender } = render(
      <form aria-label="f">
        <Combobox label="País" options={options} name="pais" defaultValue="fr" />
      </form>,
    );
    const form = screen.getByRole('form', { name: 'f' });
    expect(submitted(form)).toEqual([['pais', 'fr']]);
    const multi = render(
      <form aria-label="m">
        <Combobox label="País" options={options} name="pais" multiple defaultValue={['es', 'fr']} />
      </form>,
    );
    expect(submitted(multi.getByRole('form', { name: 'm' }) as HTMLFormElement)).toEqual([
      ['pais', 'es'],
      ['pais', 'fr'],
    ]);
    rerender(
      <form aria-label="f">
        <Combobox label="País" options={options} name="pais" defaultValue="fr" disabled />
      </form>,
    );
    expect(submitted(form)).toEqual([]);
  });

  it('Combobox native variant honours disabled and name', () => {
    render(<Combobox label="País" options={options} native name="pais" disabled />);
    const select = screen.getByRole('combobox', { name: 'País' });
    expect(select).toBeDisabled();
    expect(select).toHaveAttribute('name', 'pais');
  });

  it('DatePicker and DateRangePicker: disabled blocks typing and the calendar button', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <>
        <DatePicker label="Fecha" disabled onValueChange={onValueChange} />
        <DateRangePicker label="Periodo" disabled />
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'Fecha' })).toBeDisabled();
    expect(screen.getByRole('textbox', { name: 'Periodo' })).toBeDisabled();
    for (const button of screen.getAllByRole('button', { name: /Fecha|Periodo/ })) {
      expect(button).toBeDisabled();
      await user.click(button);
    }
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('DatePicker: disabled hidden input is not submitted', () => {
    render(
      <form aria-label="f">
        <DatePicker label="Fecha" name="fecha" defaultValue={{ year: 2026, month: 3, day: 15 }} disabled />
      </form>,
    );
    expect(submitted(screen.getByRole('form', { name: 'f' }))).toEqual([]);
  });

  it('TagInput: disabled blocks typing and removal, name submits each tag', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container, rerender } = render(
      <form aria-label="f">
        <TagInput label="Etiquetas" defaultValue={['iva', 'irpf']} name="tags" onValueChange={onValueChange} />
      </form>,
    );
    const form = screen.getByRole('form', { name: 'f' });
    expect(submitted(form)).toEqual([
      ['tags', 'iva'],
      ['tags', 'irpf'],
    ]);
    rerender(
      <form aria-label="f">
        <TagInput label="Etiquetas" defaultValue={['iva', 'irpf']} name="tags" onValueChange={onValueChange} disabled />
      </form>,
    );
    const input = screen.getByRole('textbox', { name: 'Etiquetas' });
    expect(input).toBeDisabled();
    await user.type(input, 'nuevo{Enter}');
    expect(onValueChange).not.toHaveBeenCalled();
    for (const remove of screen.queryAllByRole('button', { name: /iva|irpf/ })) expect(remove).toBeDisabled();
    expect(submitted(form)).toEqual([]);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('FileUpload: disabled blocks the file input and drops', async () => {
    const onUpload = vi.fn(async () => undefined);
    const { container } = render(<FileUpload label="Adjuntar" onUpload={onUpload} disabled />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input).toBeDisabled();
    expect(container.querySelector('.m-upload')).toHaveAttribute('data-disabled', 'true');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders disabled controls on the server', () => {
    expect(renderToString(<Combobox label="País" options={options} disabled />)).toContain('disabled');
    expect(renderToString(<TagInput label="Etiquetas" disabled />)).toContain('disabled');
  });
});
