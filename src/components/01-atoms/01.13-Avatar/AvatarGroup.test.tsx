import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import rawCss from './AvatarGroup.css?raw';
import { normalizeCss } from '../../../test/normalizeCss';
const css = normalizeCss(rawCss);
import { Avatar } from './Avatar';
import { AvatarGroup } from './AvatarGroup';

describe('AvatarGroup', () => {
  it('is a named group of avatars and passes axe', async () => {
    const { container } = render(
      <AvatarGroup label="Revisores">
        <Avatar name="Jane Cooper" />
        <Avatar name="Ana Ruiz" />
      </AvatarGroup>,
    );
    expect(screen.getByRole('group', { name: 'Revisores' }).children).toHaveLength(2);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('keeps max faces and lists the rest in a menu, with arrows between them', async () => {
    const user = userEvent.setup();
    render(
      <AvatarGroup label="Revisores" max={2} size="sm" density="compact">
        <Avatar name="Jane Cooper" status="online" />
        <Avatar name="Ana Ruiz" />
        <Avatar name="Luis Pardo" />
        <Avatar name="Marta Gil" />
      </AvatarGroup>,
    );
    const group = screen.getByRole('group', { name: 'Revisores' });
    expect(group).toHaveAttribute('data-size', 'sm');
    expect(group).toHaveAttribute('data-density', 'compact');
    expect(screen.getByRole('img', { name: 'Jane Cooper, Disponible' })).toHaveAttribute('data-size', 'sm');
    expect(screen.queryByRole('img', { name: 'Luis Pardo' })).toBeNull();
    await user.tab();
    expect(screen.getByRole('button', { name: '+2 more' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    await waitFor(() => expect(screen.getByRole('menuitem', { name: 'Luis Pardo' })).toHaveFocus());
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Marta Gil' })).toHaveFocus();
  });

  it('rings the stack with a logical overlap and drops the lift when motion is reduced', () => {
    expect(css).toMatch(/margin-inline-start/);
    expect(css).toMatch(/border-radius:\s*var\(--radius-full\)/);
    expect(css).toMatch(/\[data-reduced-motion="true"\]/);
    expect(css).not.toMatch(/margin-left|padding-left/);
  });
});
