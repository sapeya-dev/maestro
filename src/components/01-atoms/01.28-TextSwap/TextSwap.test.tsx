import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { TextSwap } from './TextSwap';

describe('TextSwap', () => {
  it('keeps the old text as a hidden leaving layer and removes it when its animation ends', async () => {
    const { container, rerender } = render(<TextSwap value="Guardando…" live />);
    rerender(<TextSwap value="Guardado" live />);
    const out = container.querySelector('[data-out]')!;
    expect(out).toHaveTextContent('Guardando…');
    expect(out).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('Guardado')).not.toHaveAttribute('data-out');
    // jsdom has no AnimationEvent, so React listens to the prefixed name there.
    fireEvent.animationEnd(out);
    fireEvent(out, new Event('webkitAnimationEnd', { bubbles: true }));
    expect(container.querySelectorAll('.m-swap-layer')).toHaveLength(1);
    expect(container.firstChild).toHaveAttribute('aria-live', 'polite');
    expect(await axe(container)).toHaveNoViolations();
  });
});
