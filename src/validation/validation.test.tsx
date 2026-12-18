import { useRef } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { email, fromSafeParse, minLength, required, useField, useForm, type SafeParseLike } from './index';

function FieldHarness({
  asyncCheck,
}: {
  asyncCheck?: (v: string, signal: AbortSignal) => Promise<string | undefined>;
}) {
  const field = useField({
    initialValue: '',
    validators: [
      required('Required'),
      minLength(3, 'Too short'),
      ...(asyncCheck ? [(v: string, ctx: { readonly signal: AbortSignal }) => asyncCheck(v, ctx.signal)] : []),
    ],
  });
  return (
    <div>
      <input
        aria-label="Username"
        value={field.value}
        onChange={(e) => field.onChange(e.target.value)}
        onBlur={field.onBlur}
      />
      {field.validating && <span>Checking</span>}
      {field.error && <span role="alert">{field.error}</span>}
    </div>
  );
}

describe('validation engine', () => {
  it('validates on blur, then live on change once touched (blur-then-live)', async () => {
    const user = userEvent.setup();
    render(<FieldHarness />);
    const input = screen.getByLabelText('Username');

    await user.type(input, 'ab');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    await user.tab();
    expect(await screen.findByRole('alert')).toHaveTextContent('Too short');

    await user.type(input, 'c');
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
  });

  it('cancels stale async validations so out-of-order responses never overwrite newer state', async () => {
    const user = userEvent.setup();
    const resolvers: Array<(v: string | undefined) => void> = [];
    const aborted: boolean[] = [];

    render(
      <FieldHarness
        asyncCheck={(_value, signal) =>
          new Promise((resolve) => {
            signal.addEventListener('abort', () => aborted.push(true));
            resolvers.push(resolve);
          })
        }
      />,
    );

    const input = screen.getByLabelText('Username');
    await user.type(input, 'abc');
    await user.tab();
    expect(resolvers).toHaveLength(1);

    await user.type(input, 'd');
    expect(resolvers).toHaveLength(2);
    expect(aborted).toHaveLength(1);

    // Resolve the second (latest) as valid, then resolve the stale first as an error
    resolvers[1](undefined);
    resolvers[0]('Taken');
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
  });

  it('supports schema-agnostic safeParse adapter and focuses first invalid control on submit', async () => {
    const user = userEvent.setup();
    const onValid = vi.fn();

    const fakeZodSchema: SafeParseLike<{ email: string; name: string }> = {
      safeParse(input) {
        const data = input as { email: string; name: string };
        const issues: Array<{ path: string[]; message: string }> = [];
        if (!data.name) issues.push({ path: ['name'], message: 'Name required' });
        if (email('Bad email')(data.email, { signal: new AbortController().signal })) {
          issues.push({ path: ['email'], message: 'Bad email' });
        }
        return issues.length > 0 ? { success: false, error: { issues } } : { success: true, data };
      },
    };

    function FormHarness() {
      const formRef = useRef<HTMLFormElement>(null);
      const form = useForm({
        initialValues: { name: '', email: 'nope' },
        schema: fromSafeParse(fakeZodSchema),
        formRef,
      });
      return (
        <form ref={formRef} onSubmit={form.handleSubmit(onValid)}>
          <input
            name="name"
            aria-label="Name"
            value={form.values.name}
            onChange={(e) => form.setFieldValue('name', e.target.value)}
            onBlur={() => form.setFieldBlur('name')}
          />
          {form.errors.name && <span role="alert">{form.errors.name}</span>}
          <input
            name="email"
            aria-label="Email"
            value={form.values.email}
            onChange={(e) => form.setFieldValue('email', e.target.value)}
            onBlur={() => form.setFieldBlur('email')}
          />
          {form.errors.email && <span role="alert">{form.errors.email}</span>}
          <button type="submit">Save</button>
        </form>
      );
    }

    render(<FormHarness />);
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onValid).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Name')).toHaveFocus();
    expect(screen.getByText('Name required')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Name'), 'Ada');
    await user.clear(screen.getByLabelText('Email'));
    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(onValid).toHaveBeenCalledWith({ name: 'Ada', email: 'ada@example.com' }));
  });
});
