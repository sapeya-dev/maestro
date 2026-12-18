import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { ConsentBanner } from './ConsentBanner';

describe('ConsentBanner (#53)', () => {
  it('gives Accept and Reject equal prominence, keeps optional boxes unchecked, persists, and passes axe', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    window.localStorage.removeItem('test-consent-53');

    const { container } = render(<ConsentBanner storageKey="test-consent-53" onSave={onSave} />);

    const rejectBtn = screen.getByRole('button', { name: 'Reject all' });
    const acceptBtn = screen.getByRole('button', { name: 'Accept all' });
    expect(rejectBtn.className).toBe(acceptBtn.className);

    await user.click(screen.getByRole('button', { name: 'Preferences' }));
    const analytics = screen.getByLabelText('Analytics') as HTMLInputElement;
    expect(analytics.checked).toBe(false);

    await user.click(analytics);
    await user.click(screen.getByRole('button', { name: 'Save preferences' }));
    expect(onSave).toHaveBeenCalledWith({ essential: true, analytics: true, marketing: false });

    // Reopen trigger is now available
    expect(screen.getByRole('button', { name: 'Cookie preferences' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders cleanly during SSR', () => {
    const html = renderToString(<ConsentBanner storageKey={null} />);
    expect(html).toContain('Privacy preferences');
  });
});
