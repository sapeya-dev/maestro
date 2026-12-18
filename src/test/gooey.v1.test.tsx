import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { GooeyActions, GooeyMorph, GooeySearch } from '../index';
import { setReducedMotion } from './setup';

describe('Gooey molecules v1 public API contract (#63)', () => {
  it('exports GooeyActions, GooeyMorph and GooeySearch from root and renders cleanly during SSR', () => {
    const html = renderToString(
      <div>
        <GooeyActions label="Quick create" actions={[{ id: 'new', label: 'New doc', icon: 'plus' }]} />
        <GooeyMorph
          label="View mode"
          defaultValue="a"
          options={[
            { value: 'a', label: 'List' },
            { value: 'b', label: 'Grid' },
          ]}
        />
        <GooeySearch label="Search" />
      </div>,
    );
    expect(html).toContain('Quick create');
    expect(html).toContain('View mode');
    expect(html).toContain('Search');
  });

  it('disables SVG goo filter under reduced motion while preserving Escape and selection interactions', async () => {
    setReducedMotion(true);
    try {
      const user = userEvent.setup();
      const { container } = render(
        <div>
          <GooeyActions label="Actions" actions={[{ id: 'a1', label: 'Upload', icon: 'upload' }]} />
          <GooeyMorph
            label="Mode"
            defaultValue="list"
            options={[
              { value: 'list', label: 'List' },
              { value: 'grid', label: 'Grid' },
            ]}
          />
        </div>,
      );

      await user.click(screen.getByRole('button', { name: 'Actions' }));
      expect(container.querySelectorAll('feColorMatrix')).toHaveLength(0);

      await user.keyboard('{Escape}');
      await user.click(screen.getByRole('radio', { name: 'Grid' }));
      expect(screen.getByRole('radio', { name: 'Grid' })).toHaveAttribute('aria-checked', 'true');
    } finally {
      setReducedMotion(false);
    }
  });
});
