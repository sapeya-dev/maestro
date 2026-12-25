import { useId, useState, type ReactNode } from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Button } from '../../01-atoms';
import { SkipLink } from '../../01-atoms/01.33-SkipLink/SkipLink';
import { useLocale } from '../../../i18n';
import './AppShell.css';

export interface AppShellProps extends Pick<DataApi, 'density' | 'motion'> {
  /** Top sticky header content. */
  header?: ReactNode;
  /** Optional collapsible navigation sidebar. */
  sidebar?: ReactNode;
  /** Accessible label for the sidebar navigation landmark. */
  sidebarLabel?: string;
  /** Start with sidebar collapsed. */
  defaultSidebarCollapsed?: boolean;
  /** Optional bottom navigation slot (e.g. mobile BottomNav). */
  bottomNav?: ReactNode;
  /** Optional top scroll meter or progress indicator. */
  scrollMeter?: ReactNode;
  /** Render the "skip to content" link as the first focusable element. Defaults to true. */
  skipLink?: boolean;
  /** Skip link text. Defaults to the locale catalog ("Skip to content"). */
  skipLinkLabel?: string;
  /** id of the main landmark the skip link targets. Defaults to a generated id. */
  mainId?: string;
  /** Main content. */
  children: ReactNode;
  className?: string;
}

/**
 * AppShell organism (#51):
 * Responsive application layout composing a sticky header, collapsible sidebar landmark,
 * main content region with optional scroll meter, and optional mobile bottom-nav slot.
 * A skip link (#107) lets keyboard users bypass the header, sidebar and bottom navigation.
 */
export function AppShell({
  header,
  sidebar,
  sidebarLabel: sidebarLabelProp,
  defaultSidebarCollapsed = false,
  bottomNav,
  scrollMeter,
  skipLink = true,
  skipLinkLabel,
  mainId,
  children,
  density,
  motion,
  className,
}: AppShellProps) {
  const { t } = useLocale();
  const sidebarLabel = sidebarLabelProp ?? t('appShell.sidebar');
  const [collapsed, setCollapsed] = useState(defaultSidebarCollapsed);
  const sidebarId = useId();
  const generatedMainId = useId();
  const contentId = mainId ?? `${generatedMainId}-main`;

  return (
    <div className={cx('m-app-shell', className)} {...dataApi({ density, motion })}>
      {skipLink && <SkipLink href={`#${contentId}`}>{skipLinkLabel ?? t('appShell.skipToContent')}</SkipLink>}
      {scrollMeter}
      <header className="m-app-shell-header">
        {sidebar && (
          <Button
            variant="ghost"
            size="sm"
            aria-expanded={!collapsed}
            aria-controls={sidebarId}
            onClick={() => setCollapsed((v) => !v)}
          >
            {collapsed ? t('appShell.showSidebar') : t('appShell.hideSidebar')}
          </Button>
        )}
        {header}
      </header>

      <div className="m-app-shell-body">
        {sidebar && (
          <aside
            id={sidebarId}
            aria-label={sidebarLabel}
            className="m-app-shell-sidebar"
            data-collapsed={String(collapsed)}
            hidden={collapsed}
          >
            {sidebar}
          </aside>
        )}
        <main id={contentId} tabIndex={-1} className="m-app-shell-main">
          {children}
        </main>
      </div>

      {bottomNav && <div className="m-app-shell-bottom">{bottomNav}</div>}
    </div>
  );
}
