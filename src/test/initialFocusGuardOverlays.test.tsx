import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Combobox, DatePicker, Popover } from '../components/02-molecules';
import { Button } from '../components/01-atoms';

const frames = (n: number) =>
  new Promise<void>((resolve) => {
    const step = () => (n-- <= 0 ? resolve() : requestAnimationFrame(step));
    step();
  });
const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
];
const today = { year: 2026, month: 12, day: 25 };

describe('Delayed initial focus keeps focus that already moved inside a Popover or date sheet (#189)', () => {
  it('Popover: a Combobox focused right after opening keeps focus and its open list', async () => {
    render(
      <Popover trigger={<Button>Filters</Button>} title="Filters" open>
        <Combobox label="City" options={options} />
      </Popover>,
    );
    const combo = screen.getByRole('combobox', { name: 'City' });
    combo.focus();
    await frames(4);
    expect(combo).toHaveFocus();
    expect(combo).toHaveAttribute('aria-expanded', 'true');
  });

  it('DatePicker sheet: a control focused right after opening keeps focus', async () => {
    render(<DatePicker label="Fecha" sheet today={today} />);
    fireEvent.click(screen.getByRole('button', { name: 'Choose Fecha' }));
    const previous = screen.getByRole('button', { name: 'Previous month' });
    previous.focus();
    await frames(4);
    expect(previous).toHaveFocus();
  });

  it('still moves initial focus to the close button when nothing inside has focus', async () => {
    const { unmount } = render(
      <Popover trigger={<Button>Filters</Button>} title="Filters" open>
        <Combobox label="City" options={options} />
      </Popover>,
    );
    await frames(4);
    expect(document.activeElement).toHaveClass('m-popover-close');
    unmount();

    render(<DatePicker label="Fecha" sheet today={today} />);
    fireEvent.click(screen.getByRole('button', { name: 'Choose Fecha' }));
    await frames(4);
    expect(document.activeElement).toHaveAccessibleName('Close');
  });

  it('returns focus to the date input when the sheet closes with Escape', async () => {
    const user = userEvent.setup();
    render(<DatePicker label="Fecha" sheet today={today} />);
    await user.click(screen.getByRole('button', { name: 'Choose Fecha' }));
    await frames(4);
    await user.keyboard('{Escape}');
    await frames(4);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('textbox', { name: 'Fecha' })).toHaveFocus();
  });
});
