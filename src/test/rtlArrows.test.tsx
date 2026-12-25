import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { Calendar } from '../components/03-organisms/03.05-Calendar/Calendar';
import { TreeView } from '../components/03-organisms/03.17-TreeView/TreeView';
import { Carousel } from '../components/03-organisms/03.16-Carousel/Carousel';
import { DataGrid } from '../components/03-organisms/03.25-DataGrid/DataGrid';
import { TagInput } from '../components/02-molecules/02.27-TagInput/TagInput';
import { Rating } from '../components/02-molecules/02.28-Rating/Rating';
import { NotchModes } from '../components/02-molecules/02.11-NotchPanel/NotchControls';
import { isRtl } from '../utils/direction';

const rtl = (ui: ReactNode) => render(<div dir="rtl">{ui}</div>);
const today = { year: 2026, month: 3, day: 15 };

describe('horizontal arrow keys follow the visual direction in RTL (#119)', () => {
  it('isRtl reads the computed direction', () => {
    const { container } = rtl(<span>x</span>);
    expect(isRtl(container.querySelector('span'))).toBe(true);
    expect(isRtl(null)).toBe(false);
  });

  it('Calendar: ArrowLeft moves to the next day', async () => {
    rtl(<Calendar today={today} />);
    screen.getByRole('button', { name: /^15\b/ }).focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('button', { name: /^16\b/ })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: /^15\b/ })).toHaveFocus();
  });

  it('TreeView: ArrowLeft expands and ArrowRight collapses', async () => {
    rtl(<TreeView label="Files" nodes={[{ id: 'src', label: 'src', children: [{ id: 'atoms', label: 'atoms' }] }]} />);
    const src = screen.getByRole('treeitem', { name: 'src' });
    src.focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(src).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{ArrowRight}');
    expect(src).toHaveAttribute('aria-expanded', 'false');
  });

  it('Carousel: ArrowLeft goes to the next slide', async () => {
    rtl(
      <Carousel
        label="Highlights"
        slides={[
          { id: 'a', label: 'Slide 1', content: <p>One</p> },
          { id: 'b', label: 'Slide 2', content: <p>Two</p> },
        ]}
      />,
    );
    screen.getByRole('button', { name: 'Next slide' }).focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('button', { name: 'Go to Slide 2' })).toHaveAttribute('aria-current', 'true');
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Go to Slide 1' })).toHaveAttribute('aria-current', 'true');
  });

  it('DataGrid: ArrowLeft moves to the next column and the resize handle grows toward the end', async () => {
    rtl(
      <DataGrid
        label="Grid"
        columns={[
          { id: 'a', header: 'A', accessor: (r: { id: string }) => r.id },
          { id: 'b', header: 'B', accessor: (r: { id: string }) => r.id },
        ]}
        rows={[{ id: '1' }]}
        getRowId={(r) => r.id}
      />,
    );
    const cells = screen.getAllByRole('gridcell');
    cells[0]!.focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(cells[1]).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(cells[0]).toHaveFocus();

    const handle = screen.getByRole('button', { name: 'Resize A column' });
    const header = handle.closest('[role="columnheader"]') as HTMLElement;
    const before = header.style.inlineSize || header.getAttribute('style') || '';
    fireEvent.keyDown(handle, { key: 'ArrowLeft' });
    const after = header.style.inlineSize || header.getAttribute('style') || '';
    expect(after).not.toBe(before);
  });

  it('TagInput: ArrowRight from the empty input moves to the last chip', async () => {
    rtl(<TagInput label="Emails" defaultValue={['ana', 'luis']} />);
    screen.getByRole('textbox', { name: 'Emails' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'luis' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'ana' })).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(screen.getByRole('textbox', { name: 'Emails' })).toHaveFocus();
  });

  it('Rating: ArrowLeft increases and ArrowRight decreases', async () => {
    rtl(<Rating label="Score" defaultValue={3} />);
    screen.getByRole('radio', { name: '3 of 5' }).focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('radio', { name: /4/ })).toBeChecked();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: /3/ })).toBeChecked();
  });

  it('NotchModes: ArrowLeft moves to the next mode', async () => {
    rtl(
      <NotchModes
        label="Sound"
        modes={[
          { value: 'ring', label: 'Ring', icon: 'volume' },
          { value: 'silent', label: 'Silent', icon: 'volume' },
        ]}
      />,
    );
    screen.getByRole('radio', { name: 'Ring' }).focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('radio', { name: 'Silent' })).toHaveFocus();
  });
});
