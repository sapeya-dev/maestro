import { useCallback, useState, useSyncExternalStore } from 'react';
import { useLocale } from '../../../i18n';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Button } from '../../01-atoms';
import { Dialog } from '../03.01-Dialog/Dialog';
import './ConsentBanner.css';

export interface ConsentCategory {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly required?: boolean;
}

export type ConsentPreferences = Record<string, boolean>;

export interface ConsentBannerProps extends Pick<DataApi, 'density' | 'motion'> {
  title?: string;
  description?: string;
  categories?: ReadonlyArray<ConsentCategory>;
  /** Storage key for SSR-safe localStorage persistence. Pass null to disable persistence. */
  storageKey?: string | null;
  onSave?: (prefs: ConsentPreferences) => void;
  className?: string;
}

// The stored consent is an external store. The server snapshot is null, so hydration renders
// the banner and React then re-renders with the stored preferences, without a mismatch (#165).
const noSubscription = () => () => {};
const serverSnapshot = () => null;
const snapshotCache = new Map<string, { raw: string | null; value: ConsentPreferences | null }>();

function readStoredConsent(key: string | null): ConsentPreferences | null {
  if (!key || typeof window === 'undefined') return null;
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    return null;
  }
  const cached = snapshotCache.get(key);
  if (cached && cached.raw === raw) return cached.value;
  let value: ConsentPreferences | null;
  try {
    value = raw ? (JSON.parse(raw) as ConsentPreferences) : null;
  } catch {
    value = null;
  }
  snapshotCache.set(key, { raw, value });
  return value;
}

function buildDefaults(categories: ReadonlyArray<ConsentCategory>, acceptAll: boolean): ConsentPreferences {
  const out: ConsentPreferences = {};
  for (const cat of categories) {
    out[cat.id] = cat.required ? true : acceptAll;
  }
  return out;
}

/**
 * Ethical ConsentBanner organism (#53):
 * - Accept all and Reject all share equal visual prominence (same variant and size).
 * - Optional categories are never pre-ticked.
 * - Granular preferences dialog + SSR-safe localStorage persistence + reopenable trigger.
 */
export function ConsentBanner({
  title: titleProp,
  description: descriptionProp,
  categories: categoriesProp,
  storageKey = 'maestro-consent',
  onSave,
  density,
  motion,
  className,
}: ConsentBannerProps) {
  const { t } = useLocale();
  const title = titleProp ?? t('consent.title');
  const description = descriptionProp ?? t('consent.description');
  const defaultCategories: ReadonlyArray<ConsentCategory> = [
    {
      id: 'essential',
      label: t('consent.essential'),
      description: t('consent.essentialDescription'),
      required: true,
    },
    { id: 'analytics', label: t('consent.analytics'), description: t('consent.analyticsDescription') },
    { id: 'marketing', label: t('consent.marketing'), description: t('consent.marketingDescription') },
  ];
  const categories = categoriesProp ?? defaultCategories;
  const stored = useSyncExternalStore(noSubscription, () => readStoredConsent(storageKey), serverSnapshot);
  const [savedState, setSaved] = useState<ConsentPreferences | null>(null);
  const saved = savedState ?? stored;
  const [draftState, setDraft] = useState<ConsentPreferences | null>(null);
  const draft = draftState ?? saved ?? buildDefaults(categories, false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const persist = useCallback(
    (next: ConsentPreferences) => {
      setSaved(next);
      setDraft(next);
      if (storageKey && typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          // Ignore storage quota / private mode failures
        }
      }
      onSave?.(next);
    },
    [storageKey, onSave],
  );

  const handleAcceptAll = () => {
    persist(buildDefaults(categories, true));
    setDialogOpen(false);
  };

  const handleRejectAll = () => {
    persist(buildDefaults(categories, false));
    setDialogOpen(false);
  };

  const handleSaveCustom = () => {
    persist(draft);
    setDialogOpen(false);
  };

  return (
    <>
      {saved ? (
        <Button variant="ghost" size="sm" onClick={() => setDialogOpen(true)}>
          {t('consent.cookiePreferences')}
        </Button>
      ) : (
        <section aria-label={title} className={cx('m-consent', className)} {...dataApi({ density, motion })}>
          <div className="m-consent-copy">
            <h2 className="m-consent-title">{title}</h2>
            <p className="m-consent-desc">{description}</p>
          </div>
          <div className="m-consent-actions">
            <Button variant="outline" size="md" onClick={handleRejectAll}>
              {t('consent.rejectAll')}
            </Button>
            <Button variant="outline" size="md" onClick={handleAcceptAll}>
              {t('consent.acceptAll')}
            </Button>
            <Button variant="ghost" size="md" onClick={() => setDialogOpen(true)}>
              {t('consent.preferences')}
            </Button>
          </div>
        </section>
      )}

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={t('consent.manageTitle')}
        description={t('consent.manageDescription')}
      >
        <div className="m-consent-categories">
          {categories.map((cat) => (
            <div key={cat.id} className="m-consent-category">
              <div>
                <label>
                  <input
                    type="checkbox"
                    checked={Boolean(cat.required || draft[cat.id])}
                    disabled={cat.required}
                    onChange={(e) => {
                      const checked = e.currentTarget.checked;
                      setDraft({ ...draft, [cat.id]: checked });
                    }}
                  />
                  <span>{cat.label}</span>
                </label>
                <p>{cat.description}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="m-consent-actions">
          <Button variant="outline" size="sm" onClick={handleRejectAll}>
            {t('consent.rejectAll')}
          </Button>
          <Button variant="outline" size="sm" onClick={handleAcceptAll}>
            {t('consent.acceptAll')}
          </Button>
          <Button variant="solid" size="sm" onClick={handleSaveCustom}>
            {t('consent.save')}
          </Button>
        </div>
      </Dialog>
    </>
  );
}
