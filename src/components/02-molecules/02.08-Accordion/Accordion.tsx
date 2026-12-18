import { useId, type ComponentProps, type ReactNode, type Ref } from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Icon } from '../../01-atoms/01.22-Icon/Icon';
import './Accordion.css';

export interface AccordionItem {
  id: string;
  title: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface AccordionProps
  extends Omit<ComponentProps<'div'>, 'ref' | 'onToggle'>, Pick<DataApi, 'density' | 'size'> {
  items: AccordionItem[];
  /** single: opening one closes the others (native exclusive <details name>). */
  type?: 'single' | 'multiple';
  /** Ids open on first render (uncontrolled, the browser owns the state after that). */
  defaultOpen?: string[];
  /** Heading level wrapping each summary text, for the page outline. Default 3. */
  level?: 2 | 3 | 4;
  onToggle?: (id: string, open: boolean) => void;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Accordion (D2) on native <details>/<summary>: keyboard, find-in-page and no-JS for free.
 * Height animates with `interpolate-size` + ::details-content (CSS first, B3.1); browsers
 * without it open instantly. The chevron turns, so state is not colour alone.
 */
export function Accordion({
  items,
  type = 'multiple',
  defaultOpen = [],
  level = 3,
  onToggle,
  density,
  size,
  className,
  ref,
  ...rest
}: AccordionProps) {
  const name = useId();
  const H = `h${level}` as 'h3';
  return (
    <div {...rest} ref={ref} className={cx('m-accordion', className)} {...dataApi({ density, size })}>
      {items.map((it) => (
        <details
          key={it.id}
          className="m-accordion-item"
          name={type === 'single' ? name : undefined}
          open={defaultOpen.includes(it.id) || undefined}
          data-disabled={it.disabled || undefined}
          onToggle={(e) => onToggle?.(it.id, (e.currentTarget as HTMLDetailsElement).open)}
        >
          <summary
            className="m-accordion-summary m-focus"
            aria-disabled={it.disabled || undefined}
            tabIndex={it.disabled ? -1 : undefined}
            onClick={(e) => it.disabled && e.preventDefault()}
          >
            <H className="m-accordion-heading">{it.title}</H>
            <Icon name="chevron-down" size="sm" className="m-accordion-chevron" />
          </summary>
          <div className="m-accordion-content">{it.content}</div>
        </details>
      ))}
    </div>
  );
}
