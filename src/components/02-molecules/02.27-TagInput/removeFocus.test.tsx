import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { TagInput } from './TagInput';

function Harness({ initial }: { initial: string[] }) {
  const [tags, setTags] = useState(initial);
  return <TagInput label="Tags" value={tags} onValueChange={setTags} />;
}

describe('TagInput focus after removing a tag (#158)', () => {
  it('moves focus to the following tag when a middle tag is removed', async () => {
    const user = userEvent.setup();
    render(<Harness initial={['alpha', 'beta', 'gamma']} />);
    await user.click(screen.getByRole('button', { name: 'Remove beta' }));
    expect(screen.queryByText('beta')).toBeNull();
    expect(screen.getByRole('button', { name: 'gamma' })).toHaveFocus();
  });

  it('moves focus to the preceding tag when the last tag is removed', async () => {
    const user = userEvent.setup();
    render(<Harness initial={['alpha', 'beta', 'gamma']} />);
    await user.click(screen.getByRole('button', { name: 'Remove gamma' }));
    expect(screen.getByRole('button', { name: 'beta' })).toHaveFocus();
  });

  it('moves focus to the input when the only tag is removed', async () => {
    const user = userEvent.setup();
    render(<Harness initial={['alpha']} />);
    await user.click(screen.getByRole('button', { name: 'Remove alpha' }));
    expect(screen.getByRole('textbox', { name: 'Tags' })).toHaveFocus();
  });
});
