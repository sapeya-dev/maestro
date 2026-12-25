import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Tab, TabList, TabPanel, Tabs } from './Tabs';

function Closable({
  initial = ['a', 'b', 'c'],
  disabled = [] as string[],
  ...rest
}: {
  initial?: string[];
  disabled?: string[];
  value?: string;
  onValueChange?: (v: string) => void;
}) {
  const [tabs, setTabs] = useState(initial);
  return (
    <>
      {initial.map((t) => (
        <button key={t} onClick={() => setTabs((prev) => prev.filter((x) => x !== t))}>
          remove {t}
        </button>
      ))}
      <Tabs defaultValue="b" {...rest}>
        <TabList label="T">
          {tabs.map((t) => (
            <Tab key={t} value={t} disabled={disabled.includes(t)}>
              {t}
            </Tab>
          ))}
        </TabList>
        {tabs.map((t) => (
          <TabPanel key={t} value={t}>
            panel {t}
          </TabPanel>
        ))}
      </Tabs>
    </>
  );
}

const selected = () =>
  screen
    .getAllByRole('tab')
    .filter((t) => t.getAttribute('aria-selected') === 'true')
    .map((t) => t.textContent);

describe('Tabs when the selected tab is removed (#160)', () => {
  it('selects another enabled tab and shows its panel', async () => {
    const user = userEvent.setup();
    render(<Closable />);
    await user.click(screen.getByText('remove b'));
    expect(selected()).toHaveLength(1);
    expect(screen.getAllByRole('tabpanel')).toHaveLength(1);
  });

  it('skips disabled tabs for the fallback', async () => {
    const user = userEvent.setup();
    render(<Closable disabled={['a']} />);
    await user.click(screen.getByText('remove b'));
    expect(selected()).toEqual(['c']);
    expect(screen.getByRole('tabpanel')).toHaveTextContent('panel c');
  });

  it('does nothing when a tab that is not selected is removed', async () => {
    const user = userEvent.setup();
    render(<Closable />);
    await user.click(screen.getByText('remove a'));
    expect(selected()).toEqual(['b']);
    expect(screen.getByRole('tabpanel')).toHaveTextContent('panel b');
  });

  it('reports the fallback through onValueChange when controlled', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Closable value="b" onValueChange={onValueChange} />);
    await user.click(screen.getByText('remove b'));
    expect(onValueChange).toHaveBeenCalledWith('a');
    expect(selected()).toEqual(['a']);
    expect(screen.getByRole('tabpanel')).toHaveTextContent('panel a');
  });
});
