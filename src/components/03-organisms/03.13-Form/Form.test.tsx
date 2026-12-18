import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { Input } from '../../01-atoms';
import { Form } from './Form';

describe('Form', () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it('shows and focuses the top error summary on failed submit, links to the invalid field, and passes axe', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    const { container } = render(
      <Form
        submitLabel="Save project"
        errors={[{ fieldId: 'project-name', message: 'Project name is required' }]}
        onSubmit={onSubmit}
      >
        <Input id="project-name" label="Project name" invalid />
      </Form>,
    );

    const submit = screen.getByRole('button', { name: 'Save project' });
    expect(submit).toBeEnabled();

    await user.click(submit);
    expect(onSubmit).not.toHaveBeenCalled();

    const alert = await screen.findByRole('alert');
    await waitFor(() => expect(alert).toHaveFocus());

    await user.click(screen.getByRole('button', { name: 'Project name is required' }));
    expect(screen.getByLabelText('Project name')).toHaveFocus();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('prevents double submission while async submit is pending and clears draft on success', async () => {
    const user = userEvent.setup();
    let resolveSubmit: (() => void) | undefined;
    const onSubmit = vi.fn(
      () =>
        new Promise<void>((r) => {
          resolveSubmit = r;
        }),
    );

    render(
      <Form submitLabel="Create" draftKey="maestro-form-draft" draftValue={{ name: 'Atlas' }} onSubmit={onSubmit}>
        <Input id="f-name" label="Name" defaultValue="Atlas" />
      </Form>,
    );

    expect(window.localStorage.getItem('maestro-form-draft')).toContain('Atlas');

    const btn = screen.getByRole('button', { name: 'Create' });
    await user.click(btn);
    await user.click(btn);
    expect(onSubmit).toHaveBeenCalledTimes(1);

    resolveSubmit?.();
    await waitFor(() => expect(window.localStorage.getItem('maestro-form-draft')).toBeNull());
  });

  it('renders cleanly during SSR', () => {
    const html = renderToString(
      <Form submitLabel="Send" onSubmit={() => undefined}>
        <Input id="ssr-name" label="Name" />
      </Form>,
    );
    expect(html).toContain('m-form');
  });
});
