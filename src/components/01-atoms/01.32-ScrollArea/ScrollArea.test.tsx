import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { setReducedMotion } from '../../../test/setup';
import { ScrollArea } from './ScrollArea';

describe('ScrollArea', () => {
  it('becomes keyboard-focusable when it has no focusable children and passes axe', async () => {
    const { container } = render(
      <ScrollArea label="Release notes" maxHeight="12rem">
        <p>Line 1</p>
        <p>Line 2</p>
      </ScrollArea>,
    );
    const region = screen.getByRole('region', { name: 'Release notes' });
    expect(region).toHaveAttribute('tabindex', '0');
    expect(region.querySelector('.m-scroll-meter')).toHaveAttribute('data-axis', 'y');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('omits tabIndex automatically when a focusable child exists', () => {
    render(
      <ScrollArea label="Actions list">
        <button type="button">Edit</button>
      </ScrollArea>,
    );
    expect(screen.getByRole('region', { name: 'Actions list' })).not.toHaveAttribute('tabindex');
  });

  it('supports horizontal axis, RTL, reduced motion, and SSR', async () => {
    setReducedMotion(true);
    try {
      const { container } = render(
        <div dir="rtl">
          <ScrollArea label="Timeline" axis="x" maxWidth="18rem">
            <p>Item 1</p>
          </ScrollArea>
        </div>,
      );
      const region = screen.getByRole('region', { name: 'Timeline' });
      expect(region).toHaveAttribute('data-axis', 'x');
      expect(region.querySelector('.m-scroll-meter')).toHaveAttribute('data-axis', 'x');
      expect(await axe(container)).toHaveNoViolations();
    } finally {
      setReducedMotion(false);
    }

    const html = renderToString(
      <ScrollArea label="SSR panel" maxHeight="10rem">
        <p>Content</p>
      </ScrollArea>,
    );
    expect(html).toContain('m-scroll-area');
    expect(html).toContain('m-scroll-meter');
  });
});
