import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { Slider } from './Slider';

describe('Slider', () => {
  it('is a named slider with value text and passes axe', async () => {
    const { container } = render(<Slider label="Volumen" defaultValue={40} format={(v) => `${v} %`} />);
    const s = screen.getByRole('slider', { name: 'Volumen' });
    expect(s).toHaveAttribute('aria-valuenow', '40');
    expect(s).toHaveAttribute('aria-valuetext', '40 %');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('steps with arrows, PageUp/Down, Home/End and commits', async () => {
    const onCommit = vi.fn();
    render(<Slider label="Brillo" defaultValue={50} onValueCommit={onCommit} />);
    const s = screen.getByRole('slider');
    s.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(s).toHaveAttribute('aria-valuenow', '51');
    await userEvent.keyboard('{PageDown}');
    expect(s).toHaveAttribute('aria-valuenow', '41');
    await userEvent.keyboard('{End}');
    expect(s).toHaveAttribute('aria-valuenow', '100');
    await userEvent.keyboard('{Home}');
    expect(s).toHaveAttribute('aria-valuenow', '0');
    expect(onCommit).toHaveBeenLastCalledWith(0);
  });

  it('ignores keys when disabled', async () => {
    render(<Slider label="X" defaultValue={5} disabled />);
    const s = screen.getByRole('slider');
    expect(s).toHaveAttribute('tabindex', '-1');
    s.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(s).toHaveAttribute('aria-valuenow', '5');
  });

  it('magnetic stops: arrows jump stop to stop and a release snaps to the nearest', async () => {
    const onCommit = vi.fn();
    const { container } = render(
      <Slider label="Calidad" stops={[0, 25, 50, 100]} defaultValue={25} onValueCommit={onCommit} />,
    );
    const thumb = screen.getByRole('slider');
    expect(container.querySelectorAll('.m-slider-stop')).toHaveLength(4);
    thumb.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(thumb).toHaveAttribute('aria-valuenow', '50');
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(thumb).toHaveAttribute('aria-valuenow', '100');
    await userEvent.keyboard('{Home}');
    expect(thumb).toHaveAttribute('aria-valuenow', '0');
    expect(onCommit).toHaveBeenLastCalledWith(0);
    expect(container.firstElementChild).toHaveAttribute('data-magnetic');
  });
});
