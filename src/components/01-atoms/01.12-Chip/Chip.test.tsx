import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { Combobox } from '../../02-molecules/02.26-Combobox/Combobox';
import { TagInput } from '../../02-molecules/02.27-TagInput/TagInput';
import { Chip } from './Chip';

describe('Chip', () => {
  it('filter chip toggles aria-pressed by click and keyboard', async () => {
    const onSel = vi.fn();
    const { container } = render(<Chip onSelectedChange={onSel}>Pendientes</Chip>);
    const c = screen.getByRole('button', { name: 'Pendientes' });
    expect(c).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(c);
    expect(c).toHaveAttribute('aria-pressed', 'true');
    c.focus();
    await userEvent.keyboard(' ');
    expect(onSel.mock.calls.map((x) => x[0])).toEqual([true, false]);
    expect(await axe(container)).toHaveNoViolations();
  });
  it('tag chip has a labelled remove button', async () => {
    const onRemove = vi.fn();
    const { container } = render(<Chip onRemove={onRemove}>Diseño</Chip>);
    await userEvent.click(screen.getByRole('button', { name: 'Remove Diseño' }));
    expect(onRemove).toHaveBeenCalledOnce();
    expect(await axe(container)).toHaveNoViolations();
  });
});

function Tags({ initial }: { initial: string[] }) {
  const [tags, setTags] = useState(initial);
  return (
    <div>
      <button type="button">Before</button>
      {tags.map((t) => (
        <Chip key={t} onRemove={() => setTags((prev) => prev.filter((x) => x !== t))}>
          {t}
        </Chip>
      ))}
      <button type="button">After</button>
    </div>
  );
}

describe('Chip remove keeps focus (#207)', () => {
  it('moves focus to the next chip, then the previous one', async () => {
    const user = userEvent.setup();
    render(<Tags initial={['a', 'b', 'c']} />);
    screen.getByRole('button', { name: 'Remove b' }).focus();
    await user.keyboard('{Enter}');
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.getByRole('button', { name: 'Remove c' })).toHaveFocus();
    await user.keyboard('{Enter}');
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.getByRole('button', { name: 'Remove a' })).toHaveFocus();
  });

  it('moves focus to a nearby control when the last chip is removed', async () => {
    const user = userEvent.setup();
    render(<Tags initial={['a']} />);
    screen.getByRole('button', { name: 'Remove a' }).focus();
    await user.keyboard('{Enter}');
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it('moves focus to the Combobox input when its last chip is removed', async () => {
    const user = userEvent.setup();
    render(
      <Combobox
        label="Tags"
        multiple
        options={[
          { value: 'a', label: 'Alpha' },
          { value: 'b', label: 'Beta' },
        ]}
        defaultValue={['a']}
      />,
    );
    screen.getByRole('button', { name: 'Remove Alpha' }).focus();
    await user.keyboard('{Enter}');
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.getByRole('combobox')).toHaveFocus();
  });

  it('keeps TagInput focus handling on its tag buttons', async () => {
    const user = userEvent.setup();
    render(<TagInput label="Tags" defaultValue={['one', 'two']} />);
    screen.getByRole('button', { name: 'Remove one' }).focus();
    await user.keyboard('{Enter}');
    await new Promise((r) => setTimeout(r, 20));
    expect(document.activeElement).not.toBe(document.body);
    expect(document.activeElement?.closest('.m-tags')).not.toBeNull();
  });
});
