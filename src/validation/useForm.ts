import { useCallback, useEffect, useRef, useState, type FormEvent, type RefObject } from 'react';
import type { FieldErrors, FormSchemaAdapter, ValidationMode } from './types';

export interface UseFormOptions<TValues extends Record<string, unknown>> {
  readonly initialValues: TValues;
  readonly schema?: FormSchemaAdapter<TValues>;
  readonly mode?: ValidationMode;
  /** Optional form element ref used to focus the first invalid named control on failed submit. */
  readonly formRef?: RefObject<HTMLFormElement | null>;
}

export interface UseFormReturn<TValues extends Record<string, unknown>> {
  readonly values: TValues;
  readonly errors: FieldErrors<TValues>;
  readonly touched: Partial<Record<keyof TValues, boolean>>;
  readonly dirty: boolean;
  readonly submitting: boolean;
  readonly setFieldValue: <K extends keyof TValues>(name: K, value: TValues[K]) => void;
  readonly setFieldBlur: <K extends keyof TValues>(name: K) => void;
  readonly setFieldError: <K extends keyof TValues>(name: K, message: string | undefined) => void;
  readonly validate: (candidate?: TValues) => Promise<FieldErrors<TValues>>;
  readonly handleSubmit: (
    onValid: (values: TValues) => void | Promise<void>,
  ) => (event?: FormEvent<HTMLFormElement>) => Promise<boolean>;
  readonly reset: (nextInitial?: TValues) => void;
}

function focusFirstInvalid(form: HTMLFormElement | null | undefined, errors: Record<string, string | undefined>) {
  if (!form) return;
  const firstKey = Object.keys(errors).find((key) => Boolean(errors[key]));
  if (!firstKey) return;
  const el = form.elements.namedItem(firstKey);
  if (el && 'focus' in el && typeof el.focus === 'function') {
    el.focus();
  }
}

/**
 * Multi-field form state and validation hook supporting schema-agnostic
 * adapters, blur-then-live feedback, and focus-first-invalid on submit.
 */
export function useForm<TValues extends Record<string, unknown>>({
  initialValues,
  schema,
  mode = 'blur-then-live',
  formRef,
}: UseFormOptions<TValues>): UseFormReturn<TValues> {
  const [baseline, setBaseline] = useState<TValues>(initialValues);
  const [values, setValues] = useState<TValues>(initialValues);
  const [errors, setErrors] = useState<FieldErrors<TValues>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof TValues, boolean>>>({});
  const [submitting, setSubmitting] = useState(false);

  const valuesRef = useRef(values);
  const schemaRef = useRef(schema);
  // Live validations can resolve out of order; only the latest run may write errors (#143).
  const liveRunRef = useRef(0);

  useEffect(() => {
    valuesRef.current = values;
  }, [values]);

  useEffect(() => {
    schemaRef.current = schema;
  }, [schema]);

  const validate = useCallback(async (candidate?: TValues): Promise<FieldErrors<TValues>> => {
    const adapter = schemaRef.current;
    // A submit validation supersedes any live validation still in flight (#143).
    liveRunRef.current += 1;
    if (!adapter) {
      setErrors({});
      return {};
    }
    const runId = liveRunRef.current;
    const nextErrors = await adapter(candidate ?? valuesRef.current);
    // reset() while the schema was validating makes this result stale (#212).
    if (runId === liveRunRef.current) setErrors(nextErrors);
    return nextErrors;
  }, []);

  const runLive = useCallback(<K extends keyof TValues>(name: K, candidate: TValues) => {
    const adapter = schemaRef.current;
    if (!adapter) return;
    const runId = ++liveRunRef.current;
    void Promise.resolve(adapter(candidate)).then(
      (allErrors) => {
        if (runId !== liveRunRef.current) return;
        setErrors((prev) => ({ ...prev, [name]: allErrors[name] }));
      },
      () => undefined,
    );
  }, []);

  const setFieldValue = useCallback(
    <K extends keyof TValues>(name: K, value: TValues[K]) => {
      const next = { ...valuesRef.current, [name]: value };
      valuesRef.current = next;
      setValues(next);
      const shouldValidateLive =
        mode === 'change' || (mode === 'blur-then-live' && (touched[name] || Boolean(errors[name])));
      if (shouldValidateLive) runLive(name, next);
      // The value changed: a live validation of the previous value is stale (#143).
      else liveRunRef.current += 1;
    },
    [mode, touched, errors, runLive],
  );

  const setFieldBlur = useCallback(
    <K extends keyof TValues>(name: K) => {
      setTouched((prev) => ({ ...prev, [name]: true }));
      if (mode !== 'submit') runLive(name, valuesRef.current);
    },
    [mode, runLive],
  );

  const setFieldError = useCallback(<K extends keyof TValues>(name: K, message: string | undefined) => {
    setErrors((prev) => ({ ...prev, [name]: message }));
  }, []);

  const handleSubmit = useCallback(
    (onValid: (vals: TValues) => void | Promise<void>) =>
      async (event?: FormEvent<HTMLFormElement>): Promise<boolean> => {
        event?.preventDefault();
        const allTouched: Partial<Record<keyof TValues, boolean>> = {};
        for (const key of Object.keys(valuesRef.current) as Array<keyof TValues>) {
          allTouched[key] = true;
        }
        setTouched(allTouched);

        const submitted = valuesRef.current;
        const pending = validate(submitted);
        // validate() bumps the run counter synchronously before awaiting the schema.
        const runId = liveRunRef.current;
        const nextErrors = await pending;
        // The form was reset (or changed) while the submit validation was in flight: drop it (#212).
        if (runId !== liveRunRef.current) return false;
        const hasErrors = Object.values(nextErrors).some(Boolean);
        if (hasErrors) {
          focusFirstInvalid(formRef?.current ?? event?.currentTarget, nextErrors as Record<string, string | undefined>);
          return false;
        }

        setSubmitting(true);
        try {
          await onValid(submitted);
          return true;
        } finally {
          setSubmitting(false);
        }
      },
    [validate, formRef],
  );

  const reset = useCallback(
    (nextInitial?: TValues) => {
      liveRunRef.current += 1;
      const target = nextInitial ?? baseline;
      setBaseline(target);
      valuesRef.current = target;
      setValues(target);
      setErrors({});
      setTouched({});
      setSubmitting(false);
    },
    [baseline],
  );

  const dirty = (Object.keys(values) as Array<keyof TValues>).some((key) => !Object.is(values[key], baseline[key]));

  return {
    values,
    errors,
    touched,
    dirty,
    submitting,
    setFieldValue,
    setFieldBlur,
    setFieldError,
    validate,
    handleSubmit,
    reset,
  };
}
