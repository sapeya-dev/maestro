import { cloneElement, isValidElement, type ComponentProps, type ReactNode, type Ref } from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { Icon } from '../../01-atoms/01.22-Icon/Icon';
import { Menu } from '../02.05-Menu/Menu';
import './Breadcrumbs.css';

export interface Crumb {
  id: string;
  label: string;
  href?: string;
}

export interface BreadcrumbsProps
  extends Omit<ComponentProps<'nav'>, 'ref'>, Pick<DataApi, 'size' | 'density' | 'motion'> {
  /** Accessible name of the nav. */
  label?: string;
  items: Crumb[];
  /**
   * Replaces the default anchor. Use `<Link asChild>` here for a router.
   * The current page is never passed through: it stays plain text.
   */
  renderLink?: (item: Crumb, props: { className: string }) => ReactNode;
  /** Name of the button that holds the collapsed middle. */
  menuLabel?: string;
  ref?: Ref<HTMLElement>;
}

/**
 * Breadcrumbs (D2, C5.2). Use when the hierarchy is deeper than two levels.
 * Do not use for a single page, or instead of the nav bar.
 * The last item is the current page. On a narrow container the middle folds into a Menu.
 * Motion level: none.
 */
export function Breadcrumbs({
  label: labelProp,
  items,
  renderLink,
  menuLabel: menuLabelProp,
  size,
  density,
  motion,
  className,
  ref,
  ...rest
}: BreadcrumbsProps) {
  const { t } = useLocale();
  const label = labelProp ?? t('breadcrumbs.label');
  const menuLabel = menuLabelProp ?? t('breadcrumbs.menu');
  if (items.length === 0) return null;
  const head = items[0];
  const tail = items[items.length - 1];
  const middle = items.slice(1, -1);
  const only = items.length === 1;
  return (
    <nav
      {...rest}
      ref={ref}
      aria-label={label}
      className={cx('m-breadcrumbs', className)}
      {...dataApi({ size, density, motion })}
    >
      <ol className="m-breadcrumbs-list">
        {!only && (
          <Item>
            <CrumbAnchor item={head} renderLink={renderLink} />
          </Item>
        )}
        {middle.length > 0 && <Collapsed middle={middle} menuLabel={menuLabel} renderLink={renderLink} />}
        {middle.map((item) => (
          <Item key={item.id} className="m-breadcrumbs-middle">
            <Sep />
            <CrumbAnchor item={item} renderLink={renderLink} />
          </Item>
        ))}
        <Item>
          {!only && <Sep />}
          <span className="m-breadcrumbs-current" aria-current="page">
            {tail.label}
          </span>
        </Item>
      </ol>
    </nav>
  );
}

function Item({ className, children }: { className?: string; children: ReactNode }) {
  return <li className={cx('m-breadcrumbs-item', className)}>{children}</li>;
}

function Sep() {
  return <Icon name="chevron-right" size="sm" className="m-breadcrumbs-sep" aria-hidden />;
}

function CrumbAnchor({ item, renderLink }: { item: Crumb; renderLink?: BreadcrumbsProps['renderLink'] }) {
  const props = { className: 'm-breadcrumbs-link m-focus' };
  if (renderLink) return renderLink(item, props);
  return (
    <a href={item.href} {...props}>
      {item.label}
    </a>
  );
}

function Collapsed({
  middle,
  menuLabel,
  renderLink,
}: {
  middle: Crumb[];
  menuLabel: string;
  renderLink?: BreadcrumbsProps['renderLink'];
}) {
  return (
    <li className="m-breadcrumbs-item m-breadcrumbs-collapsed">
      <Sep />
      <Menu
        label={menuLabel}
        trigger={
          <button type="button" className="m-breadcrumbs-more m-focus">
            <span className="m-sr-only">{menuLabel}</span>
            <span aria-hidden="true">…</span>
          </button>
        }
        items={middle.map((item) => ({
          id: item.id,
          label: item.label,
          // Collapsed crumbs are real links, rendered like the visible ones (#159).
          href: item.href,
          renderLink: renderLink
            ? (props: Record<string, unknown>) => {
                const link = renderLink(item, { className: 'm-breadcrumbs-link m-focus' });
                if (!isValidElement<Record<string, unknown>>(link)) return link;
                // Keep the link's own content: with Link asChild the child is the router anchor.
                const { className, ...rest } = props;
                // Chain event handlers so the link keeps its own handlers (e.g. router navigation).
                for (const key of Object.keys(rest)) {
                  const ours = rest[key];
                  const theirs = link.props[key];
                  if (/^on[A-Z]/.test(key) && typeof ours === 'function' && typeof theirs === 'function') {
                    rest[key] = (...args: unknown[]) => {
                      (theirs as (...a: unknown[]) => void)(...args);
                      (ours as (...a: unknown[]) => void)(...args);
                    };
                  }
                }
                return cloneElement(link, {
                  ...rest,
                  className: cx(link.props.className as string | undefined, className as string),
                });
              }
            : undefined,
        }))}
      />
    </li>
  );
}
