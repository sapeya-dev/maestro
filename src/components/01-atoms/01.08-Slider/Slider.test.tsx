import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { Slider } from './Slider';
import { Switch } from '../01.07-Switch/Switch';
import { Select } from '../01.04-Select/Select';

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
  it('keeps decimal steps free of floating-point noise (#138)', async () => {
    const user = userEvent.setup();
    const seen: number[] = [];
    const { container } = render(
      <Slider
        label="Opacidad"
        min={0}
        max={1}
        step={0.1}
        defaultValue={0}
        name="opacity"
        onValueChange={(v) => seen.push(v)}
      />,
    );
    const thumb = screen.getByRole('slider', { name: 'Opacidad' });
    thumb.focus();
    await user.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
    expect(seen).toEqual([0.1, 0.2, 0.3]);
    expect(thumb).toHaveAttribute('aria-valuenow', '0.3');
    expect(thumb).toHaveAttribute('aria-valuetext', '0.3');
    expect(container.querySelector('input[name="opacity"]')).toHaveValue('0.3');
    await user.keyboard('{End}{ArrowLeft}');
    expect(seen.at(-1)).toBe(0.9);
  });
  it('does not submit disabled Slider, Switch or Select hidden values (#140)', () => {
    const { container } = render(
      <form>
        <Slider label="Off" name="sliderOff" defaultValue={40} disabled />
        <Slider label="On" name="sliderOn" defaultValue={40} />
        <Switch label="Off" name="switchOff" defaultChecked disabled />
        <Switch label="On" name="switchOn" defaultChecked />
        <Select label="Off" name="selectOff" defaultValue="a" disabled options={[{ value: 'a', label: 'A' }]} />
        <Select label="On" name="selectOn" defaultValue="a" options={[{ value: 'a', label: 'A' }]} />
      </form>,
    );
    const data = new FormData(container.querySelector('form')!);
    expect([...data.keys()].sort()).toEqual(['selectOn', 'sliderOn', 'switchOn']);
  });

  it('steps to the last grid point when max is not on the step grid (#200)', async () => {
    const { container } = render(<Slider label="S" min={0} max={10} step={3} defaultValue={0} />);
    const thumb = container.querySelector<HTMLElement>('[role=slider]')!;
    thumb.focus();
    await userEvent.keyboard('{End}');
    expect(thumb).toHaveAttribute('aria-valuenow', '10');
    await userEvent.keyboard('{ArrowLeft}');
    expect(thumb).toHaveAttribute('aria-valuenow', '9');
    await userEvent.keyboard('{ArrowRight}');
    expect(thumb).toHaveAttribute('aria-valuenow', '10');
    await userEvent.keyboard('{ArrowDown}');
    expect(thumb).toHaveAttribute('aria-valuenow', '9');
    await userEvent.keyboard('{ArrowUp}{Home}');
    expect(thumb).toHaveAttribute('aria-valuenow', '0');
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}');
    expect(thumb).toHaveAttribute('aria-valuenow', '10');
  });
});
