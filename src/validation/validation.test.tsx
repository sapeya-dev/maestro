import { useRef } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { email, fromSafeParse, minLength, pattern, required, useField, useForm, type SafeParseLike } from './index';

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

describe('useForm ignores stale async validation results (#143)', () => {
  function Demo({ mode = 'change' as const }: { mode?: 'change' }) {
    const form = useForm({
      initialValues: { user: '' },
      mode,
      schema: async (v: { user: string }) => {
        await new Promise((r) => setTimeout(r, v.user.length === 1 ? 80 : 5));
        return v.user === 'taken' ? { user: 'Taken' } : {};
      },
    });
    return (
      <div>
        <input aria-label="u" value={form.values.user} onChange={(e) => form.setFieldValue('user', e.target.value)} />
        <button type="button" onClick={() => form.reset()}>
          reset
        </button>
        <output>{form.errors.user ?? 'none'}</output>
      </div>
    );
  }

  it('keeps the error of the latest value when an earlier check resolves last', async () => {
    const user = userEvent.setup();
    render(<Demo />);
    await user.type(screen.getByLabelText('u'), 'taken');
    await new Promise((r) => setTimeout(r, 200));
    expect(screen.getByLabelText('u')).toHaveValue('taken');
    expect(document.querySelector('output')).toHaveTextContent('Taken');
  });

  it('does not restore errors from a check that resolves after reset', async () => {
    const user = userEvent.setup();
    render(<Demo />);
    await user.type(screen.getByLabelText('u'), 't');
    await user.click(screen.getByRole('button', { name: 'reset' }));
    await new Promise((r) => setTimeout(r, 200));
    expect(document.querySelector('output')).toHaveTextContent('none');
  });
});

describe('required() treats false as missing (#151)', () => {
  const ctx = { signal: new AbortController().signal };
  it('rejects an unchecked boolean and accepts a checked one', async () => {
    const check = required<unknown>('Accept');
    expect(await check(false, ctx)).toBe('Accept');
    expect(await check(true, ctx)).toBeUndefined();
    expect(await check(0, ctx)).toBeUndefined();
    expect(await check('', ctx)).toBe('Accept');
    expect(await check([], ctx)).toBe('Accept');
  });
});

describe('pattern() is stable with global or sticky regexes (#152)', () => {
  const ctx = { signal: new AbortController().signal };
  it.each([/^[a-z]+$/g, /^[a-z]+$/y])('gives the same result on every call for %s', async (regex) => {
    const check = pattern(regex, 'Letters only');
    const results = [];
    for (let i = 0; i < 4; i++) results.push(await check('abc', ctx));
    expect(results).toEqual([undefined, undefined, undefined, undefined]);
    expect(await check('a1', ctx)).toBe('Letters only');
    expect(await check('abc', ctx)).toBeUndefined();
    expect(regex.lastIndex).toBe(0);
  });
});
