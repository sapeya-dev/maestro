import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { View, ViewStack } from './ViewStack';

const ui = (active: string, direction?: 'forward' | 'back') => (
  <ViewStack active={active} direction={direction}>
    <View id="a" aria-label="Lista">
      <button>Abrir</button>
    </View>
    <View id="b" aria-label="Detalle">
      <p>Detalle</p>
    </View>
  </ViewStack>
);

describe('ViewStack', () => {
  it('renders only the active view and passes axe', async () => {
    const { container } = render(ui('a'));
    expect(screen.getByRole('button', { name: 'Abrir' })).toBeInTheDocument();
    expect(screen.queryByText('Detalle')).toBeNull();
    expect(container.querySelector('.m-viewstack-pane')).not.toHaveAttribute('data-state');
    expect(await axe(container)).toHaveNoViolations();
  });
  it('keeps the leaving view inert and hidden until its animation ends', () => {
    const { container, rerender } = render(ui('a'));
    rerender(ui('b', 'back'));
    const out = container.querySelector('[data-state="out"]') as HTMLElement;
    expect(out).toHaveAttribute('aria-hidden', 'true');
    expect(out).toHaveAttribute('inert');
    expect(container.firstChild).toHaveAttribute('data-direction', 'back');
    fireEvent.animationEnd(out);
    fireEvent(out, new Event('webkitAnimationEnd', { bubbles: true }));
    expect(container.querySelectorAll('.m-viewstack-pane')).toHaveLength(1);
    expect(screen.getByText('Detalle')).toBeInTheDocument();
  });
});
