import { Children, isValidElement, type ComponentProps, type ReactElement, type ReactNode, type Ref } from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './DescriptionList.css';

export type DescriptionListLayout = 'rows' | 'stacked' | 'inline';

export interface DescriptionItemData {
  /** Stable key. Defaults to the item index. */
  id?: string;
  term: ReactNode;
  description?: ReactNode;
  /** `end` aligns the description to the inline end (amounts, totals). */
  align?: 'start' | 'end';
  /** Tabular figures, for amounts, quantities and identifiers. */
  numeric?: boolean;
}

export interface DescriptionItemProps extends DescriptionItemData {
  className?: string;
}

export interface DescriptionListProps
  extends Omit<ComponentProps<'dl'>, 'ref' | 'children'>, Pick<DataApi, 'size' | 'density'> {
  /** Label/value pairs. Alternatively pass `DescriptionItem` children. */
  items?: ReadonlyArray<DescriptionItemData>;
  children?: ReactNode;
  /**
   * `rows`: term and description side by side. `stacked`: description under the term.
   * `inline`: pairs flow in one line. `rows` and `inline` become stacked in narrow containers.
   */
  layout?: DescriptionListLayout;
  /** Hairline between rows. */
  dividers?: boolean;
  /** Shown when a description is `null`, `undefined` or an empty string. Defaults to an em dash. */
  emptyPlaceholder?: ReactNode;
  ref?: Ref<HTMLDListElement>;
}

function isEmpty(value: ReactNode): boolean {
  return value === null || value === undefined || value === false || value === '';
}

/**
 * DescriptionItem: one label/value pair (`dt` + `dd`) inside a `DescriptionList`.
 */
export function DescriptionItem({ term, description, align, numeric, className }: DescriptionItemProps) {
  return (
    <div className={cx('m-dl-item', className)} data-align={align} data-numeric={numeric || undefined}>
      <dt className="m-dl-term">{term}</dt>
      <dd className="m-dl-desc" data-empty={isEmpty(description) || undefined}>
        {isEmpty(description) ? <span className="m-dl-empty">—</span> : description}
      </dd>
    </div>
  );
}

/**
 * DescriptionList (C10, C8). Label/value pairs for record detail views: invoices, receipts,
 * stock items, settings. Semantic `dl` / `dt` / `dd`, rows, stacked or inline layouts that
 * fall back to stacked in narrow containers, end-aligned tabular numbers and optional dividers.
 * Do not use it for tabular data with several columns (use `Table` or `DataGrid`). Motion level: none.
 */
export function DescriptionList({
  items,
  children,
  layout = 'rows',
  dividers = false,
  emptyPlaceholder = '—',
  size,
  density,
  className,
  ref,
  ...rest
}: DescriptionListProps) {
  const fromItems = items?.map((item, index) => <DescriptionItem key={item.id ?? index} {...item} />);
  const content = fromItems ?? children;
  const rendered = Children.map(content, (child) => {
    if (!isValidElement(child) || child.type !== DescriptionItem) return child;
    const el = child as ReactElement<DescriptionItemProps>;
    const desc = el.props.description;
    if (!isEmpty(desc)) return child;
    return (
      <div
        className={cx('m-dl-item', el.props.className)}
        data-align={el.props.align}
        data-numeric={el.props.numeric || undefined}
      >
        <dt className="m-dl-term">{el.props.term}</dt>
        <dd className="m-dl-desc" data-empty="true">
          <span className="m-dl-empty">{emptyPlaceholder}</span>
        </dd>
      </div>
    );
  });

  return (
    <dl
      ref={ref}
      className={cx('m-dl', className)}
      data-layout={layout}
      data-dividers={dividers || undefined}
      {...dataApi({ size, density })}
      {...rest}
    >
      {rendered}
    </dl>
  );
}
