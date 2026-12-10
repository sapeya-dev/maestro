import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { fireEvent } from '@testing-library/react';
import { Avatar } from './Avatar';

describe('Avatar', () => {
  it('falls back to initials and names the status', async () => {
    const { container } = render(<Avatar name="Ada Lovelace" status="away" />);
    expect(screen.getByRole('img', { name: 'Ada Lovelace, Ausente' })).toBeInTheDocument();
    expect(container.querySelector('.m-avatar-initials')).toHaveTextContent('AL');
    expect(container.querySelector('.m-avatar-status svg')).not.toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('uses initials when the image fails', () => {
    const { container } = render(<Avatar name="Grace Hopper" src="/broken.png" />);
    fireEvent.error(container.querySelector('img')!);
    expect(container.querySelector('.m-avatar-initials')).toHaveTextContent('GH');
  });
  it('generic icon when there is no usable name', () => {
    const { container } = render(<Avatar name="  " />);
    expect(container.querySelector('.m-avatar-fallback')).not.toBeNull();
  });
});
