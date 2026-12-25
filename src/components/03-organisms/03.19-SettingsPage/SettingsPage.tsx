import { useId, useState, type ReactNode } from 'react';
import { useLocale } from '../../../i18n';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Button } from '../../01-atoms';
import './SettingsPage.css';

export interface SettingsRow {
  readonly id: string;
  readonly label: string;
  readonly description?: string;
  readonly control: ReactNode;
}

export interface SettingsPageProps extends Pick<DataApi, 'density' | 'motion'> {
  title?: string;
  /** Primary rows shown up front (recommended <= 3). */
  basics: ReadonlyArray<SettingsRow>;
  /** Secondary rows collapsed behind "Advanced — N more". */
  advanced?: ReadonlyArray<SettingsRow>;
  /** Inline saved status announced in a polite live region (e.g. "Saved"). */
  savedMessage?: string;
  /** Optional danger-zone section rendered at the bottom. */
  dangerZone?: ReactNode;
  className?: string;
}

/**
 * SettingsPage organism (#49):
 * - Progressive disclosure: basic settings up front, optional `advanced` rows collapsed under "Advanced — N more".
 * - Inline `role="status"` saved feedback.
 * - Optional `dangerZone` slot.
 */
export function SettingsPage({
  title: titleProp,
  basics,
  advanced = [],
  savedMessage,
  dangerZone,
  density,
  motion,
  className,
}: SettingsPageProps) {
  const { t } = useLocale();
  const title = titleProp ?? t('settings.title');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const advId = useId();

  const renderRow = (row: SettingsRow) => (
    <div key={row.id} className="m-settings-row">
      <div>
        <p className="m-settings-row-label">{row.label}</p>
        {row.description && <p className="m-settings-row-desc">{row.description}</p>}
      </div>
      <div>{row.control}</div>
    </div>
  );

  return (
    <section aria-label={title} className={cx('m-settings', className)} {...dataApi({ density, motion })}>
      <header className="m-settings-head">
        <h2 className="m-settings-title">{title}</h2>
        <span className="m-settings-status" role="status" aria-live="polite">
          {savedMessage ?? ''}
        </span>
      </header>

      <div className="m-settings-list">{basics.map(renderRow)}</div>

      {advanced.length > 0 && (
        <>
          <Button
            variant="ghost"
            size="sm"
            className="m-settings-advanced-toggle"
            aria-expanded={showAdvanced}
            aria-controls={advId}
            onClick={() => setShowAdvanced((v) => !v)}
          >
            {showAdvanced ? t('settings.hideAdvanced') : t('settings.advancedMore', { count: advanced.length })}
          </Button>
          {showAdvanced && (
            <div id={advId} className="m-settings-list">
              {advanced.map(renderRow)}
            </div>
          )}
        </>
      )}

      {dangerZone && <div className="m-settings-danger">{dangerZone}</div>}
    </section>
  );
}
