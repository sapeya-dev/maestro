import type { ComponentProps, Ref } from 'react';
import type { Tone } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { Slot } from '../../../utils/slot';
import { Icon } from '../01.22-Icon/Icon';
import './Link.css';

export interface LinkProps extends Omit<ComponentProps<'a'>, 'ref'> {
  /** Opens in a new tab with a safe rel, an icon and a spoken note (D1: external links say so). */
  external?: boolean;
  externalLabel?: string;
  /** Inherit the surrounding text colour (the underline still marks it as a link). */
  inherit?: boolean;
  tone?: Tone;
  /** Render the child (e.g. a router link) with the link styles. */
  asChild?: boolean;
  ref?: Ref<HTMLAnchorElement>;
}

/** Link (D1): different from text without relying on colour (underline). Visited has its own token. */
export function Link({
  external = false,
  externalLabel: externalLabelProp,
  inherit = false,
  tone,
  asChild = false,
  className,
  children,
  ref,
  ...rest
}: LinkProps) {
  const { t } = useLocale();
  const externalLabel = externalLabelProp ?? t('link.external');
  const props = {
    ...rest,
    className: cx('m-link', className),
    'data-inherit': inherit || undefined,
    'data-tone': tone,
    ...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {}),
  };
  if (asChild)
    return (
      <Slot {...props} ref={ref as Ref<HTMLElement>}>
        {children}
      </Slot>
    );
  return (
    <a {...props} ref={ref}>
      {children}
      {external && (
        <>
          <Icon name="external" size="sm" className="m-link-external" />
          <span className="m-sr-only">{externalLabel}</span>
        </>
      )}
    </a>
  );
}
