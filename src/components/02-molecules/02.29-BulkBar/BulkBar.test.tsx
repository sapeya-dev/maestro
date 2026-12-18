import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import rawCss from './BulkBar.css?raw';
import { normalizeCss } from '../../../test/normalizeCss';
const css = normalizeCss(rawCss);
import { BulkBar } from './BulkBar';
import { useSelection } from './selection';

function Probe({ ids }: { ids: string[] }) {
  const selection = useSelection({ ids });
  return (
    <div>
      {ids.map((id) => (
        <button
          key={id}
          type="button"
          aria-pressed={selection.isSelected(id)}
          onClick={(event) => selection.toggle(id, event.shiftKey)}
        >
          {id}
        </button>
      ))}
      <button type="button" onClick={selection.selectAll}>
        Todas
      </button>
      <button type="button" onClick={selection.clear}>
        Ninguna
      </button>
      <output>{selection.selected.join(',')}</output>
      <BulkBar
        count={selection.selected.length}
        onClear={selection.clear}
        actions={[
          { id: 'archive', label: 'Archivar', onSelect: () => {} },
          { id: 'delete', label: `Eliminar ${selection.selected.length}`, tone: 'danger', onSelect: () => {} },
        ]}
      />
    </div>
  );
}

function picked() {
  return document.querySelector('output')?.textContent ?? '';
}

describe('useSelection', () => {
  it('selects a shift range, keeps other pages, and can take all or none', () => {
    const { rerender } = render(<Probe ids={['a', 'b', 'c', 'd']} />);
    fireEvent.click(screen.getByRole('button', { name: 'a' }));
    fireEvent.click(screen.getByRole('button', { name: 'd' }), { shiftKey: true });
    expect(screen.getByText('4 selected')).toBeInTheDocument();
    expect(picked()).toBe('a,b,c,d');
    rerender(<Probe ids={['e', 'f']} />);
    expect(picked()).toBe('a,b,c,d');
    fireEvent.click(screen.getByRole('button', { name: 'Todas' }));
    expect(picked()).toBe('a,b,c,d,e,f');
    fireEvent.click(screen.getByRole('button', { name: 'Ninguna' }));
    expect(picked()).toBe('');
  });

  it('replaces the choice when the mode is single', () => {
    function One() {
      const selection = useSelection({ ids: ['a', 'b'], mode: 'single' });
      return (
        <>
          <button type="button" onClick={() => selection.toggle('a', false)}>
            a
          </button>
          <button type="button" onClick={() => selection.toggle('b', false)}>
            b
          </button>
          <output>{selection.selected.join(',')}</output>
        </>
      );
    }
    render(<One />);
    fireEvent.click(screen.getByRole('button', { name: 'a' }));
    fireEvent.click(screen.getByRole('button', { name: 'b' }));
    expect(picked()).toBe('b');
  });
});

describe('BulkBar', () => {
  it('announces the count, puts the destructive action last, and Escape clears, axe', async () => {
    const onClear = vi.fn();
    const { baseElement } = render(
      <BulkBar
        count={3}
        onClear={onClear}
        actions={[
          { id: 'go', label: 'Archivar', onSelect: () => {} },
          { id: 'del', label: 'Eliminar 3', tone: 'danger', onSelect: () => {} },
        ]}
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('3 selected');
    const buttons = screen.getAllByRole('button');
    expect(buttons[0]).toHaveAccessibleName('Archivar');
    expect(buttons[buttons.length - 1]).toHaveAccessibleName(/Eliminar 3/);
    expect(buttons[buttons.length - 1]).toHaveAttribute('data-tone', 'danger');
    await userEvent.keyboard('{Escape}');
    expect(onClear).toHaveBeenCalledOnce();
    expect(await axe(baseElement)).toHaveNoViolations();
  });

  it('sticks to the block end and does not use physical margins', () => {
    expect(css).toMatch(/inset-block-end/);
    expect(css).toMatch(/position:\s*sticky/);
    expect(css).toMatch(/\[data-reduced-motion="true"\]/);
    expect(css).not.toMatch(/margin-left|padding-left/);
  });
});
