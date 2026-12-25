import { fireEvent, render, screen } from '@testing-library/react';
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
