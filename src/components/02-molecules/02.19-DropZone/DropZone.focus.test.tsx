import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DropZone } from './DropZone';

describe('DropZone keeps focus after removing the file (#184)', () => {
  it('moves focus to the file input when the remove button is activated from the keyboard', async () => {
    const user = userEvent.setup();
    const onFileChange = vi.fn();
    const { container } = render(<DropZone label="Cover" onFileChange={onFileChange} />);
    const zone = container.firstElementChild!;
    fireEvent.drop(zone, { dataTransfer: { files: [new File(['x'], 'a.png', { type: 'image/png' })] } });
    screen.getByRole('button', { name: 'Remove: a.png' }).focus();
    await user.keyboard('{Enter}');
    expect(zone).not.toHaveAttribute('data-filled');
    expect(onFileChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByLabelText(/Cover/)).toHaveFocus();
  });
});
