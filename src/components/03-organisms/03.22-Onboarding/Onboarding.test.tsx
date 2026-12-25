import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { OnboardingChecklist, OnboardingTour } from './Onboarding';

const tasks = [
  { id: 'acct', label: 'Create account', done: true },
  { id: 'key', label: 'Add API key', durationLabel: '1 min' },
];

const tourSteps = [
  { id: '1', title: 'Command palette', body: 'Press Cmd+K anywhere.' },
  { id: '2', title: 'Themes', body: 'Switch palettes in one click.' },
];

describe('Onboarding (#47)', () => {
  it('supports endowed progress, dismiss/resume, completion status and passes axe', async () => {
    const user = userEvent.setup();
    const onCompleteAll = vi.fn();
    window.localStorage.removeItem('test-ob-47');

    const { container } = render(
      <OnboardingChecklist tasks={tasks} storageKey="test-ob-47" onCompleteAll={onCompleteAll} />,
    );

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50');
    await user.click(screen.getByLabelText('Add API key'));
    expect(onCompleteAll).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveTextContent('All setup tasks complete.');

    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    const resume = screen.getByRole('button', { name: /Resume checklist/ });
    await user.click(resume);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');

    expect(await axe(container)).toHaveNoViolations();
  });

  it('steps through non-blocking OnboardingTour and allows skipping', async () => {
    const user = userEvent.setup();
    const onFinish = vi.fn();
    const { container } = render(<OnboardingTour steps={tourSteps} onFinish={onFinish} />);

    expect(screen.getByText('Step 1 of 2')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Step 2 of 2')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders cleanly during SSR', () => {
    const html = renderToString(<OnboardingChecklist tasks={tasks} storageKey={null} />);
    expect(html).toContain('Getting started');
  });
});

describe('OnboardingTour Back focus (#221)', () => {
  const steps = [
    { id: '1', title: 'Uno', body: 'a' },
    { id: '2', title: 'Dos', body: 'b' },
    { id: '3', title: 'Tres', body: 'c' },
  ];

  it('moves focus to Next when Back returns the tour to the first step', async () => {
    render(<OnboardingTour steps={steps} />);
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('heading', { name: 'Uno' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
  });

  it('keeps focus on Back when going back to a step that still shows it', async () => {
    render(<OnboardingTour steps={steps} />);
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('heading', { name: 'Dos' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back' })).toHaveFocus();
  });
});
