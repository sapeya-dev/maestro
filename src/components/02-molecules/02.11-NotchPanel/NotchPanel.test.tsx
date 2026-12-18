import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { setReducedMotion } from '../../../test/setup';
import { Button } from '../../01-atoms/01.01-Button/Button';
import { NotchModes, NotchSlider } from './NotchControls';
import { NotchPanel } from './NotchPanel';

function Volume({ side = 'end' as const, dir = 'ltr' as 'ltr' | 'rtl' }) {
  const [v, setV] = useState(40);
  return (
    <div dir={dir} style={{ position: 'relative' }}>
      <p>pantalla</p>
      <NotchPanel side={side} label="Volumen" caption={`${v} %`} trigger={<Button>Volumen</Button>}>
        <NotchSlider label="Volumen" value={v} onValueChange={setV} />
      </NotchPanel>
    </div>
  );
}

const modes = [
  { value: 'ring', label: 'Sonido', icon: 'bell' as const },
  { value: 'silent', label: 'Silencio', icon: 'bell-off' as const, tone: 'danger' as const },
  { value: 'work', label: 'Trabajo', icon: 'briefcase' as const },
];

describe('NotchPanel', () => {
  it('opens a named non-modal dialog out of the edge, draws the shape and passes axe', async () => {
    const { baseElement } = render(<Volume />);
    const btn = screen.getByRole('button', { name: 'Volumen' });
    await userEvent.click(btn);
    expect(btn).toHaveAttribute('aria-expanded', 'true');
    const dlg = await screen.findByRole('dialog', { name: 'Volumen' });
    expect(btn).toHaveAttribute('aria-controls', dlg.id);
    expect(dlg).toHaveAttribute('data-edge', 'right');
    await waitFor(() => expect(dlg.querySelector('path')?.getAttribute('d')).toMatch(/^M /));
    expect(await axe(baseElement)).toHaveNoViolations();
  });

  it('logical side: end is the left edge in RTL', async () => {
    render(<Volume dir="rtl" />);
    await userEvent.click(screen.getByRole('button', { name: 'Volumen' }));
    await waitFor(() => expect(screen.getByRole('dialog')).toHaveAttribute('data-edge', 'left'));
  });

  it('keyboard: focus moves to the slider, arrows / Page / Home / End change it, Escape closes and returns focus', async () => {
    render(<Volume />);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    const s = await screen.findByRole('slider', { name: 'Volumen' });
    await waitFor(() => expect(s).toHaveFocus());
    expect(s).toHaveAttribute('aria-orientation', 'vertical');
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    expect(s).toHaveAttribute('aria-valuenow', '42');
    await userEvent.keyboard('{PageDown}');
    expect(s).toHaveAttribute('aria-valuetext', '32 %');
    await userEvent.keyboard('{End}');
    expect(s).toHaveAttribute('aria-valuenow', '100');
    await userEvent.keyboard('{Home}');
    expect(s).toHaveAttribute('aria-valuenow', '0');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Volumen' })).toHaveFocus();
  });

  it('outside click closes; reduced motion still opens and closes', async () => {
    setReducedMotion(true);
    render(<Volume />);
    await userEvent.click(screen.getByRole('button', { name: 'Volumen' }));
    await screen.findByRole('dialog');
    await userEvent.click(screen.getByText('pantalla'));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    setReducedMotion(false);
  });

  it('mode list: radiogroup with roving focus, caption echoes the mode, axe', async () => {
    function Modes() {
      const [m, setM] = useState('ring');
      return (
        <div style={{ position: 'relative' }}>
          <NotchPanel side="start" label="Modo" caption={modes.find((x) => x.value === m)?.label} defaultOpen>
            <NotchModes label="Modo de sonido" modes={modes} value={m} onValueChange={setM} />
          </NotchPanel>
        </div>
      );
    }
    const { baseElement } = render(<Modes />);
    const group = await screen.findByRole('radiogroup', { name: 'Modo de sonido' });
    const ring = screen.getByRole('radio', { name: 'Sonido' });
    expect(ring).toHaveAttribute('aria-checked', 'true');
    expect(screen.getAllByRole('radio').filter((r) => r.tabIndex === 0)).toHaveLength(1);
    await waitFor(() => expect(ring).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: 'Silencio' })).toHaveFocus();
    expect(screen.getByRole('radio', { name: 'Silencio' })).toHaveAttribute('aria-checked', 'true');
    expect(group.closest('.m-notch')?.querySelector('.m-notch-caption')).toHaveTextContent('Silencio');
    await userEvent.keyboard('{End}');
    expect(screen.getByRole('radio', { name: 'Trabajo' })).toHaveAttribute('aria-checked', 'true');
    expect(await axe(baseElement)).toHaveNoViolations();
  });
});
