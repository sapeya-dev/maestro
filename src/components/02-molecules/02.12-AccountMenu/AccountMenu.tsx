import type { Ref } from 'react';
import type { Placement } from '@floating-ui/react';
import { Avatar } from '../../01-atoms/01.13-Avatar/Avatar';
import { Icon } from '../../01-atoms/01.22-Icon/Icon';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { Menu, type MenuEntry } from '../02.05-Menu/Menu';
import './AccountMenu.css';

export interface AccountMenuProps {
  name: string;
  src?: string;
  /** Second line next to the avatar when `showName` (e-mail, plan). */
  detail?: string;
  items: MenuEntry[];
  /** Show name (and detail) beside the avatar: sidebar footer. Default: avatar only (topbar). */
  showName?: boolean;
  placement?: Placement;
  /** Accessible name of the button (kept in the rail too). Default "Cuenta: {name}": contains the visible name (2.5.3). */
  label?: string;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * Account menu (topbar avatar, sidebar footer): a round avatar button that opens the Menu
 * (profile marked current, theme submenu, shortcuts, log out). Hit area ≥ 44px (B4.5).
 */
export function AccountMenu({
  name,
  src,
  detail,
  items,
  showName = false,
  placement = 'bottom-end',
  label,
  className,
  ref,
}: AccountMenuProps) {
  const { t } = useLocale();
  const a11y = label ?? t('account.label', { name });
  return (
    <Menu
      placement={placement}
      label={a11y}
      items={items}
      trigger={
        <button
          ref={ref}
          type="button"
          className={cx('m-account', 'm-focus', className)}
          data-show-name={showName || undefined}
          aria-label={a11y}
        >
          <Avatar name={name} src={src} size="sm" aria-hidden="true" />
          {showName && (
            <span className="m-account-text">
              <span className="m-account-name">{name}</span>
              {detail && <span className="m-account-detail">{detail}</span>}
            </span>
          )}
          {showName && <Icon name="chevron-up" size="sm" className="m-account-chevron" />}
        </button>
      }
    />
  );
}
