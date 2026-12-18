import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { AppShell } from './AppShell';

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
});
