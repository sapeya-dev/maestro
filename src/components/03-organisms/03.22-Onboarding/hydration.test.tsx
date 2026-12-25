import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { ConsentBanner } from '../03.21-ConsentBanner/ConsentBanner';
import { OnboardingChecklist } from './Onboarding';

async function hydrate(node: React.ReactElement, setup: () => void) {
  localStorage.clear();
  const html = renderToString(node);
  setup();
  const el = document.createElement('div');
  el.innerHTML = html;
  document.body.appendChild(el);
  const errors: string[] = [];
  await act(async () => {
    hydrateRoot(el, node, { onRecoverableError: (e) => errors.push(String((e as Error).message)) });
  });
  return { el, errors };
}

afterEach(() => localStorage.clear());

describe('persisted state and hydration (#165)', () => {
  it('hydrates a dismissed OnboardingChecklist without a mismatch and then shows the resume button', async () => {
    const { el, errors } = await hydrate(
      <OnboardingChecklist
        tasks={[
          { id: 'a', label: 'A' },
          { id: 'b', label: 'B' },
        ]}
        storageKey="ob-165"
      />,
      () => localStorage.setItem('ob-165', JSON.stringify({ dismissed: true, doneIds: ['a'] })),
    );
    expect(errors).toEqual([]);
    expect(el.textContent).toContain('Resume checklist (1/2)');
    el.remove();
  });

  it('hydrates ConsentBanner with stored preferences without a mismatch and then shows the preferences button', async () => {
    const { el, errors } = await hydrate(<ConsentBanner storageKey="cs-165" />, () =>
      localStorage.setItem('cs-165', JSON.stringify({ essential: true, analytics: true, marketing: false })),
    );
    expect(errors).toEqual([]);
    expect(el.textContent).toContain('Cookie preferences');
    expect(el.querySelector('section')).toBeNull();
    el.remove();
  });
});
