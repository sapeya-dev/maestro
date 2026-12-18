import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { Button } from '../../01-atoms';
import { SettingsPage } from './SettingsPage';

const basics = [
  { id: 'theme', label: 'Theme', description: 'Light or dark surface', control: <Button size="sm">Toggle</Button> },
  { id: 'lang', label: 'Language', control: <Button size="sm">English</Button> },
  { id: 'tz', label: 'Timezone', control: <Button size="sm">UTC+1</Button> },
];

const advanced = [
  { id: 'webhooks', label: 'Webhooks', control: <Button size="sm">Configure</Button> },
  { id: 'tokens', label: 'API tokens', control: <Button size="sm">Manage</Button> },
];

describe('SettingsPage (#49)', () => {
  it('shows basics upfront, toggles Advanced — N more, announces saved status and passes axe', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <SettingsPage
        basics={basics}
        advanced={advanced}
        savedMessage="Saved"
        dangerZone={
          <Button tone="danger" size="sm">
            Delete workspace
          </Button>
        }
      />,
    );

    expect(screen.getByText('Theme')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Saved');
    expect(screen.queryByText('Webhooks')).not.toBeInTheDocument();

    const toggle = screen.getByRole('button', { name: 'Advanced — 2 more' });
    await user.click(toggle);
    expect(screen.getByText('Webhooks')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete workspace' })).toBeInTheDocument();

    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders cleanly during SSR', () => {
    const html = renderToString(<SettingsPage basics={basics} advanced={advanced} />);
    expect(html).toContain('Advanced — 2 more');
  });
});
