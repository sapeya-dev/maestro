import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { Kbd } from './Kbd';

describe('Kbd', () => {
  it('maps mod per platform and reads the shortcut', async () => {
    const { container } = render(<Kbd keys={['mod', 'k']} />);
    const k = container.querySelector('.m-kbd')!;
    expect(k.querySelector('.m-sr-only')!.textContent).toMatch(/^(Ctrl|Comando) \+ K$/);
    expect(await axe(container)).toHaveNoViolations();
  });
  it('uses Apple symbols on macOS', () => {
    const spy = vi.spyOn(navigator, 'platform', 'get').mockReturnValue('MacIntel');
    const { container } = render(<Kbd keys={['mod', 'shift', 'p']} />);
    expect(container.querySelector('.m-kbd')).toHaveTextContent(/^⌘⇧PComando \+ Mayúsculas \+ P$/);
    spy.mockRestore();
  });
});
