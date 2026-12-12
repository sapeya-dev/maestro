import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { Avatar } from './Avatar';
import { AvatarGroup } from './AvatarGroup';

describe('AvatarGroup', () => {
  it('is a named group of avatars and passes axe', async () => {
    const { container } = render(
      <AvatarGroup label="Revisores"><Avatar name="Jane Cooper" /><Avatar name="Ana Ruiz" /></AvatarGroup>,
    );
    expect(screen.getByRole('group', { name: 'Revisores' }).children).toHaveLength(2);
    expect(await axe(container)).toHaveNoViolations();
  });
});
