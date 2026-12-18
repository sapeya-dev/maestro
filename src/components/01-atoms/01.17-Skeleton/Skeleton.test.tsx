import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { Skeleton } from './Skeleton';

describe('Skeleton', () => {
  it('is hidden from assistive tech and renders lines', async () => {
    const { container } = render(
      <div aria-busy="true">
        <Skeleton lines={3} />
        <Skeleton shape="circle" />
      </div>,
    );
    expect(container.querySelectorAll('.m-skeleton[data-shape="text"]')).toHaveLength(3);
    expect(container.querySelector('[data-last]')).not.toBeNull();
    container
      .querySelectorAll('.m-skeleton-stack, .m-skeleton[data-shape="circle"]')
      .forEach((n) => expect(n).toHaveAttribute('aria-hidden', 'true'));
    expect(await axe(container)).toHaveNoViolations();
  });
});
