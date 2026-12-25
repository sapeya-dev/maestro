import type { ComponentProps, ReactNode, Ref } from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Text } from '../../01-atoms/01.24-Text/Text';
import './PageHeader.css';

export type PageHeaderHeadingLevel = 1 | 2 | 3;

export interface PageHeaderProps
  extends Omit<ComponentProps<'header'>, 'ref' | 'title' | 'children'>, Pick<DataApi, 'size' | 'density'> {
  /** Screen title. */
  title: ReactNode;
  /** One line saying what the screen is for. */
  description?: ReactNode;
  /** Slot above the title: breadcrumbs, a document band or a back link. */
  eyebrow?: ReactNode;
  /** Screen actions, at the inline end on wide containers. Put the prominent action last. */
  actions?: ReactNode;
  /** Slot under the title row: section tabs, status filters or search. */
  children?: ReactNode;
  /** Heading level of the title. Defaults to 1 (one h1 per screen). */
  headingLevel?: PageHeaderHeadingLevel;
  /** id set on the heading, e.g. to label a region with aria-labelledby. */
  headingId?: string;
  ref?: Ref<HTMLElement>;
}

/**
 * PageHeader molecule (#109, C5, C7, C8). The top of a list or detail screen: optional eyebrow,
 * the screen title, one line of purpose, the screen actions and optional tabs or filters below.
 * Actions sit at the inline end on wide containers and stack below the title in narrow ones
 * (@container). Do not use it for the app chrome (Topbar) or for dialog titles. Motion: none.
 */
export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
  children,
  headingLevel = 1,
  headingId,
  size,
  density,
  className,
  ref,
  ...rest
}: PageHeaderProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <header ref={ref} className={cx('m-page-header', className)} {...dataApi({ size, density })} {...rest}>
      <div className="m-page-header-row">
        <div className="m-page-header-text">
          {eyebrow && <div className="m-page-header-eyebrow">{eyebrow}</div>}
          <Text as={Heading} variant="display" id={headingId} className="m-page-header-title">
            {title}
          </Text>
          {description && (
            <Text as="p" variant="body" tone="secondary" className="m-page-header-description">
              {description}
            </Text>
          )}
        </div>
        {actions && <div className="m-page-header-actions">{actions}</div>}
      </div>
      {children && <div className="m-page-header-below">{children}</div>}
    </header>
  );
}
