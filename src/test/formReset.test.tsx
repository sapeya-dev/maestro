import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../test/axe';
import { Input } from '../components/01-atoms/01.02-Input/Input';
import { Textarea } from '../components/01-atoms/01.03-Textarea/Textarea';
import { Select } from '../components/01-atoms/01.04-Select/Select';
import { Switch } from '../components/01-atoms/01.07-Switch/Switch';
import { Slider } from '../components/01-atoms/01.08-Slider/Slider';
import { RangeSlider } from '../components/01-atoms/01.08-Slider/RangeSlider';
import { PasswordInput } from '../components/01-atoms/01.30-PasswordInput/PasswordInput';
import { NumberInput } from '../components/01-atoms/01.31-NumberInput/NumberInput';
import { DatePicker, DateRangePicker } from '../components/02-molecules/02.23-DatePicker/DatePicker';
import { OtpInput } from '../components/02-molecules/02.25-OtpInput/OtpInput';
import { Combobox } from '../components/02-molecules/02.26-Combobox/Combobox';
import { TagInput } from '../components/02-molecules/02.27-TagInput/TagInput';
import { Rating } from '../components/02-molecules/02.28-Rating/Rating';

const options = [
  { value: 'es', label: 'España' },
  { value: 'fr', label: 'Francia' },
];

const submitted = (form: HTMLElement) => [...new FormData(form as HTMLFormElement).entries()];

async function reset(form: HTMLElement) {
  // A real reset button, so the browser also restores native controls.
  await userEvent.click(form.querySelector('button[type=reset]')!);
  // The helper restores state in a task after the reset event.
  await new Promise((resolve) => setTimeout(resolve, 10));
}

function Form({ children, onReset }: { children: React.ReactNode; onReset?: (e: React.FormEvent) => void }) {
  return (
    <form aria-label="f" onReset={onReset}>
      {children}
      <button type="reset">Reset</button>
    </form>
  );
}

describe('native form reset restores stateful controls (#131)', () => {
  it('NumberInput, Switch, Slider and RangeSlider return to their initial values', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Form>
        <NumberInput label="Importe" name="imp" defaultValue={5} />
        <Switch label="Activo" name="act" />
        <Slider label="Vol" name="vol" defaultValue={20} />
        <RangeSlider label="Rango" defaultValue={[10, 50]} />
      </Form>,
    );
    const form = screen.getByRole('form', { name: 'f' });
    const num = screen.getByLabelText('Importe');
    await user.clear(num);
    await user.type(num, '9');
    await user.tab();
    await user.click(screen.getByRole('switch', { name: 'Activo' }));
    screen.getByRole('slider', { name: 'Vol' }).focus();
    await user.keyboard('{ArrowRight}{ArrowRight}');
    fireEvent.change(screen.getByLabelText('Rango minimum'), { target: { value: '30' } });
    expect(submitted(form)).toEqual([
      ['imp', '9'],
      ['act', 'on'],
      ['vol', '22'],
    ]);
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    await waitFor(() =>
      expect(submitted(form)).toEqual([
        ['imp', '5'],
        ['act', ''],
        ['vol', '20'],
      ]),
    );
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByRole('slider', { name: 'Vol' })).toHaveAttribute('aria-valuenow', '20');
    expect([...container.querySelectorAll('input[type=range]')].map((i) => (i as HTMLInputElement).value)).toEqual([
      '10',
      '50',
    ]);
  });

  it('Select, Combobox (single, multiple and native) and TagInput return to their initial values', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Form>
        <Select label="Sel" options={options} name="sel" defaultValue="es" />
        <Combobox label="País" options={options} name="pais" defaultValue="es" />
        <Combobox label="Varios" options={options} name="varios" multiple defaultValue={['es']} />
        <Combobox label="Nativo" options={options} name="nat" native defaultValue="es" />
        <TagInput label="Tags" name="tags" defaultValue={['a']} />
      </Form>,
    );
    const form = screen.getByRole('form', { name: 'f' });
    await user.click(screen.getByRole('combobox', { name: 'Sel' }));
    await user.click(screen.getAllByRole('option', { name: 'Francia' }).filter((o) => o.closest('.m-select-list'))[0]);
    const pais = screen.getByRole('combobox', { name: 'País' });
    await user.click(pais);
    await user.click(screen.getAllByRole('option', { name: 'Francia' }).filter((o) => o.closest('.m-combo'))[0]);
    await user.click(screen.getByRole('button', { name: 'Remove España' }));
    await user.selectOptions(container.querySelector('select.m-combo-native')!, 'fr');
    await user.type(screen.getByLabelText('Tags'), 'b{Enter}');
    expect(submitted(form)).toEqual([
      ['sel', 'fr'],
      ['pais', 'fr'],
      ['nat', 'fr'],
      ['tags', 'a'],
      ['tags', 'b'],
    ]);
    expect(screen.getByRole('combobox', { name: 'Sel' })).toHaveTextContent('Francia');
    await reset(form);
    expect(submitted(form)).toEqual([
      ['sel', 'es'],
      ['pais', 'es'],
      ['varios', 'es'],
      ['nat', 'es'],
      ['tags', 'a'],
    ]);
    expect(screen.getByRole('combobox', { name: 'Sel' })).toHaveTextContent('España');
    expect(pais).toHaveValue('España');
  });

  it('DatePicker, DateRangePicker, OtpInput, Rating and PasswordInput return to their initial values', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Form>
        <DatePicker label="Fecha" name="fecha" defaultValue={{ year: 2026, month: 1, day: 10 }} />
        <DateRangePicker
          label="Periodo"
          name="per"
          defaultValue={{ start: { year: 2026, month: 1, day: 10 }, end: { year: 2026, month: 1, day: 12 } }}
        />
        <OtpInput label="OTP" name="otp" defaultValue="12" />
        <Rating label="Nota" defaultValue={2} />
        <PasswordInput label="Clave" name="clave" defaultValue="abc" />
      </Form>,
    );
    const form = screen.getByRole('form', { name: 'f' });
    const fecha = screen.getAllByLabelText('Fecha')[0];
    await user.clear(fecha);
    await user.type(fecha, '15/02/2026');
    await user.tab();
    await user.click(screen.getByRole('button', { name: /Choose Periodo/ }));
    for (const day of ['20', '22']) {
      const cell = screen.getAllByRole('gridcell').filter((c) => c.textContent?.trim() === day)[0];
      await user.click(cell.querySelector('button') ?? cell);
    }
    await user.keyboard('{Escape}');
    await user.click(container.querySelectorAll('.m-otp-box')[0]);
    await user.keyboard('987654');
    await user.click(screen.getByRole('radio', { name: '4 of 5' }));
    await user.type(container.querySelector('input[name=clave]')!, 'XYZ');
    expect(submitted(form)).toEqual([
      ['fecha', '2026-02-15'],
      ['per', '2026-01-20'],
      ['per-end', '2026-01-22'],
      ['otp', '987654'],
      ['clave', 'abcXYZ'],
    ]);
    expect(screen.getByRole('radio', { name: '4 of 5' })).toHaveAttribute('aria-checked', 'true');
    await reset(form);
    expect(submitted(form)).toEqual([
      ['fecha', '2026-01-10'],
      ['per', '2026-01-10'],
      ['per-end', '2026-01-12'],
      ['otp', '12'],
      ['clave', 'abc'],
    ]);
    expect(fecha).toHaveValue('10/1/2026');
    expect(screen.getByRole('radio', { name: '2 of 5' })).toHaveAttribute('aria-checked', 'true');
  });

  it('Input and Textarea counters match the restored text', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Form>
        <Input label="Nombre" defaultValue="Ana" maxLength={20} />
        <Textarea label="Notas" defaultValue="hola" maxLength={50} />
      </Form>,
    );
    const counts = () => [...container.querySelectorAll('.m-field-count')].map((c) => c.textContent);
    await user.type(screen.getByLabelText('Nombre'), 'bel');
    await user.type(screen.getByLabelText('Notas'), ' mundo');
    expect(counts()).toEqual(['6/20', '10/50']);
    await reset(screen.getByRole('form', { name: 'f' }));
    expect(screen.getByLabelText('Nombre')).toHaveValue('Ana');
    expect(counts()).toEqual(['3/20', '4/50']);
  });

  it('a cancelled reset changes nothing, and controlled values stay with the parent', async () => {
    const user = userEvent.setup();
    const onSwitch = vi.fn();
    render(
      <>
        <Form onReset={(e) => e.preventDefault()}>
          <Switch label="Uno" name="uno" />
        </Form>
        <form aria-label="c">
          <Switch label="Dos" checked onCheckedChange={onSwitch} />
          <Slider label="Tres" value={70} defaultValue={10} />
          <button type="reset">Reset c</button>
        </form>
      </>,
    );
    await user.click(screen.getByRole('switch', { name: 'Uno' }));
    await reset(screen.getByRole('form', { name: 'f' }));
    expect(screen.getByRole('switch', { name: 'Uno' })).toHaveAttribute('aria-checked', 'true');

    await reset(screen.getByRole('form', { name: 'c' }));
    expect(screen.getByRole('switch', { name: 'Dos' })).toHaveAttribute('aria-checked', 'true');
    expect(onSwitch).not.toHaveBeenCalled();
    expect(screen.getByRole('slider', { name: 'Tres' })).toHaveAttribute('aria-valuenow', '70');
  });

  it('controls outside a form render on the server and pass axe', async () => {
    expect(() =>
      renderToString(
        <>
          <NumberInput label="Importe" defaultValue={5} />
          <Switch label="Activo" defaultChecked />
          <Rating label="Nota" defaultValue={2} />
        </>,
      ),
    ).not.toThrow();
    const { container } = render(
      <form aria-label="f">
        <NumberInput label="Importe" defaultValue={5} />
        <TagInput label="Tags" defaultValue={['a']} />
        <OtpInput label="OTP" defaultValue="12" />
      </form>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
