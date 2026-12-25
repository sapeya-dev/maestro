import { useCallback, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useLocale } from '../../../i18n';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Button } from '../../01-atoms';
import './Onboarding.css';

export interface OnboardingTask {
  readonly id: string;
  readonly label: string;
  readonly durationLabel?: string;
  /** Initial completion state (supports endowed progress). */
  readonly done?: boolean;
}

export interface OnboardingChecklistProps extends Pick<DataApi, 'density' | 'motion'> {
  title?: string;
  tasks: ReadonlyArray<OnboardingTask>;
  /** Storage key for dismiss/resume persistence. Pass null to disable persistence. */
  storageKey?: string | null;
  completionMessage?: string;
  onCompleteAll?: () => void;
  className?: string;
}

type Persisted = { dismissed: boolean; doneIds: string[] };

// The stored checklist is an external store. The server snapshot is null, so hydration renders
// the defaults and React then re-renders with the stored state, without a mismatch (#165).
const noSubscription = () => () => {};
const serverSnapshot = () => null;
const snapshotCache = new Map<string, { raw: string | null; value: Persisted | null }>();

function readPersisted(key: string | null): Persisted | null {
  if (!key || typeof window === 'undefined') return null;
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    return null;
  }
  const cached = snapshotCache.get(key);
  if (cached && cached.raw === raw) return cached.value;
  let value: Persisted | null;
  try {
    value = raw ? (JSON.parse(raw) as Persisted) : null;
  } catch {
    value = null;
  }
  snapshotCache.set(key, { raw, value });
  return value;
}

/**
 * OnboardingChecklist organism (#47):
 * - Supports endowed progress (pre-completed tasks).
 * - Dismissible and resumable with SSR-safe localStorage persistence.
 * - Announces completion moment in a polite live region.
 */
export function OnboardingChecklist({
  title: titleProp,
  tasks,
  storageKey = 'maestro-onboarding',
  completionMessage: completionMessageProp,
  onCompleteAll,
  density,
  motion,
  className,
}: OnboardingChecklistProps) {
  const { t } = useLocale();
  const title = titleProp ?? t('onboarding.title');
  const completionMessage = completionMessageProp ?? t('onboarding.complete');
  const persisted = useSyncExternalStore(noSubscription, () => readPersisted(storageKey), serverSnapshot);
  const [dismissedState, setDismissed] = useState<boolean | null>(null);
  const [doneIdsState, setDoneIds] = useState<Set<string> | null>(null);
  const dismissed = dismissedState ?? persisted?.dismissed ?? false;
  const doneIds =
    doneIdsState ??
    (Array.isArray(persisted?.doneIds)
      ? new Set(persisted.doneIds)
      : new Set(tasks.filter((t) => t.done).map((t) => t.id)));

  const save = useCallback(
    (nextDismissed: boolean, nextDone: Set<string>) => {
      if (!storageKey || typeof window === 'undefined') return;
      try {
        window.localStorage.setItem(storageKey, JSON.stringify({ dismissed: nextDismissed, doneIds: [...nextDone] }));
      } catch {
        // Ignore storage failures
      }
    },
    [storageKey],
  );

  const toggleTask = (id: string) => {
    setDoneIds(() => {
      const next = new Set(doneIds);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      save(dismissed, next);
      if (next.size === tasks.length && tasks.length > 0) onCompleteAll?.();
      return next;
    });
  };

  const completed = tasks.filter((t) => doneIds.has(t.id)).length;
  const pct = tasks.length === 0 ? 100 : Math.round((completed / tasks.length) * 100);
  const allDone = tasks.length > 0 && completed === tasks.length;

  if (dismissed) {
    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          setDismissed(false);
          save(false, doneIds);
        }}
      >
        {t('onboarding.resume', { completed, total: tasks.length })}
      </Button>
    );
  }

  return (
    <section aria-label={title} className={cx('m-onboarding', className)} {...dataApi({ density, motion })}>
      <header className="m-onboarding-head">
        <h2 className="m-onboarding-title">
          {title} ({completed}/{tasks.length})
        </h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setDismissed(true);
            save(true, doneIds);
          }}
        >
          {t('onboarding.dismiss')}
        </Button>
      </header>

      <div
        className="m-onboarding-progress"
        role="progressbar"
        aria-label={t('onboarding.progress')}
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="m-onboarding-progress-bar" style={{ inlineSize: `${pct}%` }} />
      </div>

      {allDone && (
        <div className="m-onboarding-complete" role="status" aria-live="polite">
          {completionMessage}
        </div>
      )}

      <ul className="m-onboarding-list">
        {tasks.map((task) => {
          const isDone = doneIds.has(task.id);
          return (
            <li key={task.id} className="m-onboarding-item" data-done={String(isDone)}>
              <label>
                <input type="checkbox" checked={isDone} onChange={() => toggleTask(task.id)} />
                <span>{task.label}</span>
              </label>
              {task.durationLabel && <span className="m-tour-step-count">{task.durationLabel}</span>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export interface TourStep {
  readonly id: string;
  readonly title: string;
  readonly body: string;
}

export interface OnboardingTourProps extends Pick<DataApi, 'density' | 'motion'> {
  /** Contextual tour steps (recommended 3-5 steps). */
  steps: ReadonlyArray<TourStep>;
  open?: boolean;
  onClose?: () => void;
  onFinish?: () => void;
  className?: string;
}

/**
 * Non-blocking, skippable contextual OnboardingTour (#47).
 */
export function OnboardingTour({
  steps,
  open = true,
  onClose,
  onFinish,
  density,
  motion,
  className,
}: OnboardingTourProps) {
  const { t } = useLocale();
  const [index, setIndex] = useState(0);
  const nextButton = useRef<HTMLButtonElement>(null);
  const backActivated = useRef(false);

  // Going back to the first step removes the focused Back button: hand focus to Next (#221).
  useLayoutEffect(() => {
    if (!backActivated.current) return;
    backActivated.current = false;
    const current = document.activeElement;
    if (!current || current === document.body) nextButton.current?.focus();
  }, [index]);

  if (!open || steps.length === 0) return null;

  const step = steps[Math.min(index, steps.length - 1)]!;
  const isLast = index >= steps.length - 1;

  return (
    <aside
      aria-label={t('onboarding.tourStep', { index: index + 1, count: steps.length, title: step.title })}
      className={cx('m-tour-card', className)}
      {...dataApi({ density, motion })}
    >
      <h3 className="m-onboarding-title">{step.title}</h3>
      <p>{step.body}</p>
      <div className="m-tour-footer">
        <span className="m-tour-step-count">{t('onboarding.step', { index: index + 1, count: steps.length })}</span>
        <div className="m-tour-actions">
          <Button variant="ghost" size="sm" onClick={onClose}>
            {t('onboarding.skip')}
          </Button>
          {index > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                backActivated.current = true;
                setIndex((i) => Math.max(0, i - 1));
              }}
            >
              {t('onboarding.back')}
            </Button>
          )}
          <Button
            ref={nextButton}
            variant="solid"
            size="sm"
            onClick={() => {
              if (isLast) {
                onFinish?.();
                onClose?.();
              } else {
                setIndex((i) => i + 1);
              }
            }}
          >
            {isLast ? t('common.done') : t('onboarding.next')}
          </Button>
        </div>
      </div>
    </aside>
  );
}
