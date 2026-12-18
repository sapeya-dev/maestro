import type { ComponentProps, ReactNode, Ref } from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './Card.css';

export interface CardProps extends Omit<ComponentProps<'article'>, 'ref' | 'title'>, Pick<DataApi, 'density' | 'tone'> {
  title: ReactNode;
  /** Whole-card click: the title becomes a real link and its hit area covers the card (D2). */
  href?: string;
  /** Heading level of the title (keeps the page outline right). Default 3. */
  level?: 2 | 3 | 4;
  /** Line above the title (category, date…). */
  eyebrow?: ReactNode;
  description?: ReactNode;
  /** Image or illustration on top. Decorative unless it carries its own alt. */
  media?: ReactNode;
  /** Meta row at the bottom (badges, avatars…). */
  footer?: ReactNode;
  /** Secondary actions. They stay clickable above the card link. */
  actions?: ReactNode;
  ref?: Ref<HTMLElement>;
}

/**
 * Card (D2, V14): one level of boxes, never a card inside a card. A clickable card is a real
 * <a> on the title whose ::after covers the card, so it opens in a new tab, shows the URL and
 * reads as one link; other controls sit above it. Hover lifts the border, never the layout.
 */
export function Card({
  title,
  href,
  level = 3,
  eyebrow,
  description,
  media,
  footer,
  actions,
  density,
  tone,
  className,
  children,
  ref,
  ...rest
}: CardProps) {
  const H = `h${level}` as 'h3';
  return (
    <article
      {...rest}
      ref={ref}
      className={cx('m-card', className)}
      {...dataApi({ density, tone })}
      data-link={href ? '' : undefined}
    >
      {media != null && <div className="m-card-media">{media}</div>}
      <div className="m-card-body">
        {eyebrow != null && <p className="m-card-eyebrow">{eyebrow}</p>}
        <H className="m-card-title">
          {href ? (
            <a className="m-card-link" href={href}>
              {title}
            </a>
          ) : (
            title
          )}
        </H>
        {description != null && <p className="m-card-description">{description}</p>}
        {children}
      </div>
      {(footer != null || actions != null) && (
        <div className="m-card-footer">
          {footer != null && <div className="m-card-meta">{footer}</div>}
          {actions != null && <div className="m-card-actions">{actions}</div>}
        </div>
      )}
    </article>
  );
}
