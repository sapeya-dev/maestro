import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from 'react';
import { useLocale } from '../../../i18n';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Button } from '../../01-atoms/01.01-Button/Button';
import { Text } from '../../01-atoms/01.24-Text/Text';
import './Form.css';

export interface FormErrorItem {
  /** DOM id of the invalid control so clicking the summary item focuses it. */
  readonly fieldId: string;
  /** Human-readable error message. */
  readonly message: string;
}

export interface FormProps
  extends Omit<ComponentProps<'form'>, 'onSubmit' | 'ref'>, Pick<DataApi, 'density' | 'motion'> {
  /** Validation errors to display in the top error summary after a failed submit attempt. */
  errors?: ReadonlyArray<FormErrorItem>;
  /** Heading for the top error summary. */
  errorSummaryTitle?: string;
  /** Primary submit button label (kept visible while busy; never silently disabled before submit). */
  submitLabel?: string;
  /** Optional secondary actions rendered beside the submit button. */
  actions?: ReactNode;
  /**
   * Optional localStorage key for SSR-safe draft persistence.
   * When paired with `draftValue` and `onRestoreDraft`, saves snapshots on change
   * and clears the draft after a successful submit.
   */
  draftKey?: string;
  draftValue?: unknown;
  onRestoreDraft?: (draft: unknown) => void;
  /** Async or sync submit handler; guarded against double submission. */
  onSubmit: (event: FormEvent<HTMLFormElement>) => void | boolean | Promise<void | boolean>;
  children: ReactNode;
}

/**
 * Form orchestration organism (D3 / C4.8–C4.10):
 * - Guards against double submission while keeping the submit button label intact.
 * - Never silently disables submit before the first attempt.
 * - Renders an accessible top error summary that receives focus on failed submit
 *   with direct links to each invalid field.
 * - Supports optional SSR-safe draft saving and clearing on success.
 */
export function Form({
  errors = [],
  errorSummaryTitle: errorSummaryTitleProp,
  submitLabel,
  actions,
  draftKey,
  draftValue,
  onRestoreDraft,
  onSubmit,
  density,
  motion,
  className,
  children,
  ...rest
}: FormProps) {
  const { t } = useLocale();
  const errorSummaryTitle = errorSummaryTitleProp ?? t('form.errorSummary');
  const summaryId = useId();
  const summaryRef = useRef<HTMLDivElement>(null);
  const restoredRef = useRef(false);
  const submittingRef = useRef(false);
  const [submitting, setSubmitting] = useState(false);
  const [attempted, setAttempted] = useState(false);

  // Restore saved draft once on mount (SSR-safe)
  useEffect(() => {
    if (!draftKey || !onRestoreDraft || restoredRef.current || typeof window === 'undefined') return;
    restoredRef.current = true;
    try {
      const raw = window.localStorage.getItem(draftKey);
      if (raw !== null) onRestoreDraft(JSON.parse(raw));
    } catch {
      // Ignore storage or JSON errors
    }
  }, [draftKey, onRestoreDraft]);

  // Persist draft when draftValue changes
  useEffect(() => {
    if (!draftKey || draftValue === undefined || typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(draftKey, JSON.stringify(draftValue));
    } catch {
      // Ignore quota / private-mode storage errors
    }
  }, [draftKey, draftValue]);

  const focusField = useCallback((fieldId: string) => {
    const target = document.getElementById(fieldId);
    if (target && typeof target.focus === 'function') {
      target.focus();
    }
  }, []);

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (submittingRef.current) return;
      setAttempted(true);

      if (errors.length > 0) {
        queueMicrotask(() => summaryRef.current?.focus());
        return;
      }

      submittingRef.current = true;
      setSubmitting(true);
      try {
        const result = await onSubmit(event);
        if (result !== false && draftKey && typeof window !== 'undefined') {
          try {
            window.localStorage.removeItem(draftKey);
          } catch {
            // Ignore storage errors
          }
        }
        if (result === false) {
          queueMicrotask(() => summaryRef.current?.focus());
        }
      } finally {
        submittingRef.current = false;
        setSubmitting(false);
      }
    },
    [errors.length, onSubmit, draftKey],
  );

  const showSummary = attempted && errors.length > 0;

  return (
    <form
      {...rest}
      noValidate
      className={cx('m-form', className)}
      {...dataApi({ density, motion })}
      onSubmit={(e) => void handleSubmit(e)}
    >
      {showSummary && (
        <div
          ref={summaryRef}
          id={summaryId}
          role="alert"
          aria-labelledby={`${summaryId}-title`}
          tabIndex={-1}
          className="m-form-summary"
        >
          <Text id={`${summaryId}-title`} as="h3" variant="heading">
            {errorSummaryTitle}
          </Text>
          <ul className="m-form-summary-list">
            {errors.map((err) => (
              <li key={err.fieldId}>
                <button type="button" className="m-form-summary-link" onClick={() => focusField(err.fieldId)}>
                  {err.message}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {children}

      {(submitLabel !== undefined || actions !== undefined) && (
        <div className="m-form-actions">
          {submitLabel !== undefined && (
            <Button type="submit" loading={submitting}>
              {submitLabel}
            </Button>
          )}
          {actions}
        </div>
      )}
    </form>
  );
}
