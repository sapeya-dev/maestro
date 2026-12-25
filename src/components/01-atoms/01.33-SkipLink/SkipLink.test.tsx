import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { normalizeCss } from '../../../test/normalizeCss';
import { SkipLink } from './SkipLink';
import rawCss from './SkipLink.css?raw';

describe('SkipLink (#107)', () => {
  it('renders a link to the target and passes axe', async () => {
    const { container } = render(
      <>
        <SkipLink href="#content">Skip to content</SkipLink>
        <main id="content" tabIndex={-1}>
          Content
        </main>
      </>,
    );
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#content');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('is the first tab stop and moves focus to the target when activated', async () => {
    const user = userEvent.setup();
    render(
      <>
        <SkipLink href="#content">Skip to content</SkipLink>
        <nav aria-label="Menu">
          <a href="#a">A</a>
        </nav>
        <main id="content">Content</main>
      </>,
    );
    await user.tab();
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveFocus();
    await user.keyboard('{Enter}');
    const main = screen.getByRole('main');
    expect(main).toHaveFocus();
    expect(main).toHaveAttribute('tabindex', '-1');
  });

  it('forwards ref and renders on the server', () => {
    const ref = createRef<HTMLAnchorElement>();
    render(
      <SkipLink ref={ref} href="#x" className="extra">
        Skip
      </SkipLink>,
    );
    expect(ref.current).toBeInstanceOf(HTMLAnchorElement);
    expect(ref.current).toHaveClass('m-skip-link', 'extra');
    expect(renderToString(<SkipLink href="#x">Skip</SkipLink>)).toContain('href="#x"');
  });

  it('CSS contract: hidden until focused, logical properties only', () => {
    const css = normalizeCss(rawCss);
    expect(css).toContain('clip-path: inset(50%)');
    expect(css).toContain('.m-skip-link:focus');
    expect(css).toContain('inset-inline-start:');
    expect(css).not.toMatch(/(^|[\s;{])(left|right)\s*:/);
  });
});
