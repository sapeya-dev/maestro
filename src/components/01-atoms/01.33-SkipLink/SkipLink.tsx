import type { ComponentProps, Ref } from 'react';
import { cx } from '../../../utils/cx';
import './SkipLink.css';

export interface SkipLinkProps extends Omit<ComponentProps<'a'>, 'ref'> {
  /** Fragment of the target landmark, e.g. "#content". The target should be focusable (tabIndex={-1}). */
  href: `#${string}`;
  ref?: Ref<HTMLAnchorElement>;
}

/**
 * SkipLink atom (#107, WCAG 2.4.1 Bypass Blocks). A link to the main content that stays visually
 * hidden until it receives keyboard focus, then appears at the top inline-start corner.
 * Put it first in the tab order. Motion: none.
 */
export function SkipLink({ href, className, children, ref, onClick, ...rest }: SkipLinkProps) {
  return (
    <a
      {...rest}
      ref={ref}
      href={href}
      className={cx('m-skip-link', className)}
      data-print="hide"
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        const target = document.getElementById(decodeURIComponent(href.slice(1)));
        if (!target) return;
        // Move focus, not only the scroll position, so the next Tab continues inside the target.
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }}
    >
      {children}
    </a>
  );
}
