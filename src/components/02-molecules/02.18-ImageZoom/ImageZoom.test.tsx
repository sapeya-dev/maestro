import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { ImageZoom } from './ImageZoom';

describe('ImageZoom', () => {
  it('opens a named modal with the full image and a caption, closes with Escape and returns focus', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ImageZoom src="/a-small.jpg" fullSrc="/a.jpg" alt="Atardecer en Riazor" caption="Riazor, 19:40" />,
    );
    const trigger = screen.getByRole('button', { name: 'Atardecer en Riazor' });
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    expect(await axe(container)).toHaveNoViolations();
    await user.click(trigger);
    const dlg = await screen.findByRole('dialog');
    expect(dlg).toHaveAccessibleName('Riazor, 19:40');
    expect(dlg.querySelector('.m-imagezoom-full')).toHaveAttribute('src', '/a.jpg');
    await user.keyboard('{Escape}');
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(trigger).toHaveFocus();
  });
});
