import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { AppShell } from './AppShell';
import { LocaleProvider } from '../../../i18n';

describe('AppShell (#51)', () => {
  it('renders landmarks, toggles collapsible sidebar and passes axe', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <AppShell
        header={<span>Maestro App</span>}
        sidebar={
          <nav aria-label="Main links">
            <a href="#home">Home</a>
          </nav>
        }
        bottomNav={
          <nav aria-label="Mobile bar">
            <a href="#home">Home</a>
          </nav>
        }
      >
        <h1>Dashboard</h1>
      </AppShell>,
    );

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveTextContent('Dashboard');
    const toggle = screen.getByRole('button', { name: 'Hide sidebar' });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    await user.click(toggle);
    expect(screen.getByRole('button', { name: 'Show sidebar' })).toHaveAttribute('aria-expanded', 'false');

    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders cleanly during SSR', () => {
    const html = renderToString(
      <AppShell header={<span>App</span>} sidebar={<div>Nav</div>}>
        <p>Body</p>
      </AppShell>,
    );
    expect(html).toContain('m-app-shell');
  });
  it('skip link is the first tab stop and moves focus to main (#107)', async () => {
    const user = userEvent.setup();
    render(
      <AppShell header={<span>App</span>} sidebar={<a href="#home">Home</a>} mainId="content">
        <h1>Dashboard</h1>
      </AppShell>,
    );
    const skip = screen.getByRole('link', { name: 'Skip to content' });
    expect(skip).toHaveAttribute('href', '#content');
    await user.tab();
    expect(skip).toHaveFocus();
    await user.keyboard('{Enter}');
    const main = screen.getByRole('main');
    expect(main).toHaveAttribute('id', 'content');
    expect(main).toHaveFocus();
  });

  it('skip link can be disabled, relabelled and follows the locale (#107)', () => {
    const { rerender } = render(<AppShell skipLink={false}>Body</AppShell>);
    expect(screen.queryByRole('link', { name: 'Skip to content' })).not.toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveAttribute('tabindex', '-1');
    rerender(<AppShell skipLinkLabel="Ir al contenido">Body</AppShell>);
    expect(screen.getByRole('link', { name: 'Ir al contenido' })).toBeInTheDocument();
    rerender(
      <LocaleProvider locale="es">
        <AppShell>Body</AppShell>
      </LocaleProvider>,
    );
    expect(screen.getByRole('link', { name: 'Saltar al contenido' })).toBeInTheDocument();
  });
});
