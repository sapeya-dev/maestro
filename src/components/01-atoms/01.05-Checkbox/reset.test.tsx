import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Checkbox } from './Checkbox';
import { Radio, RadioGroup } from '../01.06-Radio/Radio';

const settle = () => new Promise((r) => setTimeout(r, 20));
const state = (el: HTMLElement) => el.closest('.m-check, .m-radio')?.getAttribute('data-state');

describe('native form reset restores Checkbox and RadioGroup (#153)', () => {
  it('returns an uncontrolled checkbox to defaultChecked, visually too', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <form>
        <Checkbox label="Acepto" name="a" />
        <Checkbox label="Def" name="b" defaultChecked />
        <button type="reset">reset</button>
      </form>,
    );
    const a = screen.getByRole('checkbox', { name: 'Acepto' }) as HTMLInputElement;
    const b = screen.getByRole('checkbox', { name: 'Def' }) as HTMLInputElement;
    await user.click(a);
    await user.click(b);
    await user.click(screen.getByRole('button', { name: 'reset' }));
    await settle();
    expect(a.checked).toBe(false);
    expect(state(a)).toBe('off');
    expect(b.checked).toBe(true);
    expect(state(b)).toBe('on');
    expect([...new FormData(container.querySelector('form')!).entries()]).toEqual([['b', 'on']]);
    await user.click(a);
    expect(a.checked).toBe(true);
    expect(state(a)).toBe('on');
  });

  it('returns an uncontrolled radio group to defaultValue, visually too', async () => {
    const user = userEvent.setup();
    render(
      <form>
        <RadioGroup legend="Envío" name="ship" defaultValue="std">
          <Radio value="std" label="Estándar" />
          <Radio value="exp" label="Exprés" />
        </RadioGroup>
        <button type="reset">reset</button>
      </form>,
    );
    const std = screen.getByRole('radio', { name: 'Estándar' }) as HTMLInputElement;
    const exp = screen.getByRole('radio', { name: 'Exprés' }) as HTMLInputElement;
    await user.click(exp);
    await user.click(screen.getByRole('button', { name: 'reset' }));
    await settle();
    expect(std.checked).toBe(true);
    expect(state(std)).toBe('on');
    expect(exp.checked).toBe(false);
    expect(state(exp)).toBe('off');
  });

  it('leaves controlled values alone and ignores a cancelled reset', async () => {
    const user = userEvent.setup();
    render(
      <form onReset={(e) => e.preventDefault()}>
        <Checkbox label="Acepto" />
        <button type="reset">reset</button>
      </form>,
    );
    const a = screen.getByRole('checkbox', { name: 'Acepto' }) as HTMLInputElement;
    await user.click(a);
    await user.click(screen.getByRole('button', { name: 'reset' }));
    await settle();
    expect(a.checked).toBe(true);
    expect(state(a)).toBe('on');
  });

  it('keeps controlled values', async () => {
    const user = userEvent.setup();
    render(
      <form>
        <Checkbox label="C" checked onChange={() => undefined} />
        <RadioGroup legend="R" value="exp" onValueChange={() => undefined}>
          <Radio value="std" label="S" />
          <Radio value="exp" label="E" />
        </RadioGroup>
        <button type="reset">reset</button>
      </form>,
    );
    await user.click(screen.getByRole('button', { name: 'reset' }));
    await settle();
    const c = screen.getByRole('checkbox', { name: 'C' }) as HTMLInputElement;
    const e = screen.getByRole('radio', { name: 'E' }) as HTMLInputElement;
    expect(c.checked).toBe(true);
    expect(state(c)).toBe('on');
    expect(e.checked).toBe(true);
    expect(state(e)).toBe('on');
  });
});
