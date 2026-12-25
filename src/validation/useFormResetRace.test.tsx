import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { useForm } from './index';

function Demo({ initial, onValid }: { initial: string; onValid: (v: { user: string }) => void }) {
  const form = useForm({
    initialValues: { user: initial },
    schema: async (v: { user: string }) => {
      await new Promise((r) => setTimeout(r, 60));
      return v.user === 'taken' ? { user: 'Taken' } : {};
    },
  });
  return (
    <form onSubmit={form.handleSubmit(onValid)}>
      <input
        name="user"
        aria-label="u"
        value={form.values.user}
        onChange={(e) => form.setFieldValue('user', e.target.value)}
      />
      <button type="submit">save</button>
      <button type="button" onClick={() => form.reset({ user: '' })}>
        reset
      </button>
      <button type="button" onClick={() => void form.validate()}>
        validate
      </button>
      <output>{form.errors.user ?? 'none'}</output>
    </form>
  );
}
const out = () => document.querySelector('output')?.textContent;
const wait = () => new Promise((r) => setTimeout(r, 200));

describe('useForm reset during async submit validation (#212)', () => {
  it('does not restore errors from a submit validation that resolves after reset', async () => {
    const user = userEvent.setup();
    const onValid = vi.fn();
    render(<Demo initial="taken" onValid={onValid} />);
    await user.click(screen.getByRole('button', { name: 'save' }));
    await user.click(screen.getByRole('button', { name: 'reset' }));
    await wait();
    expect(out()).toBe('none');
    expect(document.activeElement).not.toBe(screen.getByLabelText('u'));
    expect(onValid).not.toHaveBeenCalled();
  });

  it('does not restore errors from validate() that resolves after reset', async () => {
    const user = userEvent.setup();
    render(<Demo initial="taken" onValid={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: 'validate' }));
    await user.click(screen.getByRole('button', { name: 'reset' }));
    await wait();
    expect(out()).toBe('none');
  });

  it('does not call onValid when reset runs while a passing submit validation is in flight', async () => {
    const user = userEvent.setup();
    const onValid = vi.fn();
    render(<Demo initial="ok" onValid={onValid} />);
    await user.click(screen.getByRole('button', { name: 'save' }));
    await user.click(screen.getByRole('button', { name: 'reset' }));
    await wait();
    expect(onValid).not.toHaveBeenCalled();
  });

  it('still reports errors and submits when nothing resets the form', async () => {
    const user = userEvent.setup();
    const onValid = vi.fn();
    const { unmount } = render(<Demo initial="taken" onValid={onValid} />);
    await user.click(screen.getByRole('button', { name: 'save' }));
    await wait();
    expect(out()).toBe('Taken');
    unmount();
    render(<Demo initial="ok" onValid={onValid} />);
    await user.click(screen.getByRole('button', { name: 'save' }));
    await wait();
    expect(onValid).toHaveBeenCalledWith({ user: 'ok' });
  });
});
