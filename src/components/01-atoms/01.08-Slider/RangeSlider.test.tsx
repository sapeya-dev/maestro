import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { RangeSlider } from './RangeSlider';

describe('RangeSlider (#6)', () => {
  it('enforces minGap, renders marks & vertical orientation, fires onCommit and passes axe', async () => {
    const onChange = vi.fn();
    const onCommit = vi.fn();
    const { container } = render(
      <RangeSlider
        label="Price range"
        min={0}
        max={100}
        minGap={10}
        defaultValue={[20, 60]}
        onChange={onChange}
        onCommit={onCommit}
        marks={[
          { value: 0, label: '$0' },
          { value: 100, label: '$100' },
        ]}
      />,
    );

    const lowInput = screen.getByLabelText('Price range minimum') as HTMLInputElement;
    const highInput = screen.getByLabelText('Price range maximum') as HTMLInputElement;

    fireEvent.change(lowInput, { target: { value: '55' } });
    // Clamped to high - minGap = 50
    expect(onChange).toHaveBeenLastCalledWith([50, 60]);

    fireEvent.keyUp(highInput, { key: 'ArrowRight' });
    expect(onCommit).toHaveBeenCalled();

    expect(screen.getByText('$0')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders cleanly during SSR in vertical mode', () => {
    const html = renderToString(<RangeSlider label="Volume" orientation="vertical" />);
    expect(html).toContain('data-orientation="vertical"');
  });
});

describe('RangeSlider decimal precision (#145)', () => {
  it('rounds minGap clamping noise to the step precision', () => {
    const seen: Array<readonly [number, number]> = [];
    render(
      <RangeSlider
        label="R"
        min={0}
        max={1}
        step={0.1}
        minGap={0.3}
        defaultValue={[0, 1]}
        onChange={(v) => seen.push(v)}
      />,
    );
    const sliders = screen.getAllByRole('slider') as HTMLInputElement[];
    fireEvent.change(sliders[1], { target: { value: '0.9' } });
    fireEvent.change(sliders[0], { target: { value: '0.8' } });
    expect(seen.at(-1)).toEqual([0.6, 0.9]);
    expect(sliders[0]).toHaveValue('0.6');
    expect(document.querySelector('.m-range-value')).toHaveTextContent('0.6 – 0.9');
  });
});

describe('RangeSlider max off the step grid (#202)', () => {
  const out = () => document.querySelector('.m-range-value')?.textContent;

  it('reaches max with End and steps back to the last grid point', async () => {
    render(<RangeSlider label="R" min={0} max={10} step={3} minGap={0} defaultValue={[0, 6]} />);
    const high = screen.getByLabelText('R maximum');
    high.focus();
    await userEvent.keyboard('{End}');
    expect(out()).toBe('0 – 10');
    expect(high).toHaveValue('10');
    await userEvent.keyboard('{ArrowLeft}');
    expect(out()).toBe('0 – 9');
    await userEvent.keyboard('{ArrowRight}');
    expect(out()).toBe('0 – 10');
    await userEvent.keyboard('{ArrowDown}');
    expect(out()).toBe('0 – 9');
    await userEvent.keyboard('{ArrowUp}');
    expect(out()).toBe('0 – 10');
    await userEvent.keyboard('{PageDown}');
    expect(out()).toBe('0 – 9');
  });

  it('shows a value equal to an off-grid max on the input itself', () => {
    render(<RangeSlider label="R" min={0} max={10} step={3} minGap={0} defaultValue={[0, 10]} />);
    const high = screen.getByLabelText('R maximum');
    expect(high).toHaveValue('10');
    expect(high).toHaveAttribute('step', 'any');
    expect(out()).toBe('0 – 10');
  });

  it('snaps pointer values to the grid or to max', () => {
    render(<RangeSlider label="R" min={0} max={10} step={3} minGap={0} defaultValue={[0, 6]} />);
    const high = screen.getByLabelText('R maximum');
    fireEvent.change(high, { target: { value: '10' } });
    expect(out()).toBe('0 – 10');
    fireEvent.change(high, { target: { value: '9.6' } });
    expect(out()).toBe('0 – 10');
    fireEvent.change(high, { target: { value: '7' } });
    expect(out()).toBe('0 – 6');
    fireEvent.change(high, { target: { value: '8.2' } });
    expect(out()).toBe('0 – 9');
  });

  it('lets the low thumb reach an off-grid max when minGap allows it, and keeps minGap', async () => {
    render(<RangeSlider label="R" min={0} max={10} step={3} minGap={2} defaultValue={[0, 6]} />);
    const high = screen.getByLabelText('R maximum');
    const low = screen.getByLabelText('R minimum');
    high.focus();
    await userEvent.keyboard('{End}');
    expect(out()).toBe('0 – 10');
    low.focus();
    await userEvent.keyboard('{End}');
    expect(out()).toBe('8 – 10');
  });

  it('keeps the native step when max is on the grid', () => {
    render(<RangeSlider label="R" min={0} max={9} step={3} minGap={0} defaultValue={[0, 6]} />);
    expect(screen.getByLabelText('R maximum')).toHaveAttribute('step', '3');
  });

  it('rounds decimal steps without floating-point noise', async () => {
    render(<RangeSlider label="R" min={0} max={1} step={0.3} minGap={0} defaultValue={[0, 0.6]} />);
    const high = screen.getByLabelText('R maximum');
    high.focus();
    await userEvent.keyboard('{End}{ArrowLeft}');
    expect(out()).toBe('0 – 0.9');
    await userEvent.keyboard('{ArrowRight}');
    expect(out()).toBe('0 – 1');
  });
});
