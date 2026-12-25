import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button } from '../../01-atoms/01.01-Button/Button';
import { axe } from '../../../test/axe';
import rawCss from './Alert.css?raw';
import { normalizeCss } from '../../../test/normalizeCss';
const css = normalizeCss(rawCss);
import { Alert } from './Alert';
import { wasDismissed } from './dismissed';

const KEY = 'maestro.test.alert';

afterEach(() => localStorage.removeItem(KEY));

describe('Alert', () => {
  it('pairs a tone icon with the text, and danger interrupts, axe', async () => {
    const { container, rerender } = render(
      <Alert tone="danger" title="No se envió" action={<Button>Reintentar</Button>}>
        Revisa el correo.
      </Alert>,
    );
    const alert = screen.getByRole('alert');
    expect(alert).toHaveAttribute('data-tone', 'danger');
    expect(alert.querySelector('[data-icon="circle-x"]')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    rerender(<Alert tone="success">Factura enviada.</Alert>);
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('data-tone', 'success');
    expect(status.querySelector('[data-icon="circle-check"]')).not.toBeNull();
  });

  it('closes from the keyboard and stays closed when the key is remembered', async () => {
    const { unmount } = render(
      <Alert storageKey={KEY} motion="none">
        Mantenimiento el domingo.
      </Alert>,
    );
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(screen.queryByRole('status')).toBeNull();
    expect(wasDismissed(KEY)).toBe(true);
    unmount();
    render(<Alert storageKey={KEY}>Mantenimiento el domingo.</Alert>);
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('leaves with a fade, then unmounts', () => {
    const { container } = render(<Alert dismissible>Nota breve.</Alert>);
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    const node = container.querySelector('.m-alert');
    expect(node).toHaveAttribute('data-leaving', 'true');
    fireEvent.transitionEnd(node!, { propertyName: 'opacity' });
    expect(container.querySelector('.m-alert')).toBeNull();
  });

  it('reports dismissal and stays while the parent keeps it open', async () => {
    const onDismissedChange = vi.fn();
    render(
      <Alert dismissed={false} onDismissedChange={onDismissedChange} motion="none">
        Sigue aquí.
      </Alert>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onDismissedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('banner can stick, and the paint uses steps 2, 6 and 11', () => {
    render(
      <Alert variant="banner" sticky tone="warning">
        Queda un día.
      </Alert>,
    );
    const node = screen.getByRole('alert');
    expect(node).toHaveAttribute('data-variant', 'banner');
    expect(node).toHaveAttribute('data-sticky', 'true');
    expect(node.querySelector('[data-icon="warning"]')).not.toBeNull();
    expect(css).toMatch(/background:\s*var\(--tone-subtle\)/);
    expect(css).toMatch(/var\(--tone-6\)/);
    expect(css).toMatch(/color:\s*var\(--tone-text\)/);
    expect(css).toContain('@starting-style');
    expect(css).toContain('[data-reduced-motion="true"] .m-alert');
    expect(css).toMatch(/padding-inline|inset-inline|border-inline/);
    expect(css).not.toMatch(/margin-left|padding-left|margin-right|padding-right/);
  });
});

describe('Alert dismissal with forced reduced motion (#148)', () => {
  afterEach(() => {
    delete document.documentElement.dataset.reducedMotion;
  });

  it('removes the alert right away when reduced motion removes the fade', async () => {
    document.documentElement.dataset.reducedMotion = 'true';
    const { container } = render(<Alert dismissible>Short note.</Alert>);
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(container.querySelector('.m-alert')).toBeNull();
  });

  it('still fades out before unmounting with normal motion', async () => {
    const { container } = render(<Alert dismissible>Short note.</Alert>);
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    const node = container.querySelector('.m-alert');
    expect(node).toHaveAttribute('data-leaving', 'true');
    fireEvent.transitionEnd(node!, { propertyName: 'opacity' });
    expect(container.querySelector('.m-alert')).toBeNull();
  });
});

describe('Alert dismiss keeps focus (#208)', () => {
  it('moves focus to the next focusable element after the alert', async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">Before</button>
        <Alert dismissible motion="none" title="Heads up">
          Body
        </Alert>
        <button type="button">After</button>
      </>,
    );
    screen.getByRole('button', { name: 'Close' }).focus();
    await user.keyboard('{Enter}');
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByText('Body')).toBeNull();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it('moves focus to the previous focusable element when nothing follows', async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">Before</button>
        <Alert dismissible motion="none" title="Heads up">
          Body
        </Alert>
      </>,
    );
    screen.getByRole('button', { name: 'Close' }).focus();
    await user.keyboard('{Enter}');
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.getByRole('button', { name: 'Before' })).toHaveFocus();
  });

  it('moves focus after the exit transition ends', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Alert dismissible title="Heads up">
          Body
        </Alert>
        <button type="button">After</button>
      </>,
    );
    screen.getByRole('button', { name: 'Close' }).focus();
    await user.keyboard('{Enter}');
    const alert = document.querySelector('.m-alert');
    if (alert?.getAttribute('data-leaving')) {
      alert.dispatchEvent(Object.assign(new Event('transitionend', { bubbles: true }), { propertyName: 'opacity' }));
    }
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByText('Body')).toBeNull();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });
});
