import { useCallback, useEffect, useRef, useState } from 'react';
import type { FieldValidator, ValidationMode } from './types';

export interface UseFieldOptions<T> {
  readonly initialValue: T;
  readonly validators?: ReadonlyArray<FieldValidator<T>>;
  /** Defaults to `'blur-then-live'` (validate on blur, then live on change once touched/errored). */
  readonly mode?: ValidationMode;
}

export interface UseFieldReturn<T> {
  readonly value: T;
  readonly error: string | undefined;
  readonly touched: boolean;
  readonly dirty: boolean;
  readonly validating: boolean;
  readonly onChange: (next: T) => void;
  readonly onBlur: () => void;
  readonly validate: (candidate?: T) => Promise<string | undefined>;
  readonly setError: (message: string | undefined) => void;
  readonly reset: (nextInitial?: T) => void;
}

/**
 * Single-field validation hook implementing blur-then-live UX with
 * sync + async validator pipelines and stale-run cancellation.
 */
export function useField<T>({
  initialValue,
  validators = [],
  mode = 'blur-then-live',
}: UseFieldOptions<T>): UseFieldReturn<T> {
  const [baseline, setBaseline] = useState<T>(initialValue);
  const [value, setValue] = useState<T>(initialValue);
  const [error, setError] = useState<string | undefined>(undefined);
  const [touched, setTouched] = useState(false);
  const [validating, setValidating] = useState(false);

  const valueRef = useRef(value);
  const validatorsRef = useRef(validators);
  const runIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  useEffect(() => {
    validatorsRef.current = validators;
  }, [validators]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
    },
    [],
  );

  const validate = useCallback(async (candidate?: T): Promise<string | undefined> => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const runId = ++runIdRef.current;
    const target = candidate !== undefined ? candidate : valueRef.current;

    if (validatorsRef.current.length === 0) {
      setValidating(false);
      setError(undefined);
      return undefined;
    }

    setValidating(true);
    try {
      for (const validator of validatorsRef.current) {
        const result = await validator(target, { signal: controller.signal });
        if (controller.signal.aborted || runId !== runIdRef.current) return undefined;
        if (result) {
          setError(result);
          setValidating(false);
          return result;
        }
      }
      if (runId === runIdRef.current) {
        setError(undefined);
        setValidating(false);
      }
      return undefined;
    } catch {
      if (controller.signal.aborted || runId !== runIdRef.current) return undefined;
      setValidating(false);
      return undefined;
    }
  }, []);

  const onChange = useCallback(
    (next: T) => {
      setValue(next);
      valueRef.current = next;
      const shouldValidateLive = mode === 'change' || (mode === 'blur-then-live' && (touched || error !== undefined));
      if (shouldValidateLive) {
        void validate(next);
      }
    },
    [mode, touched, error, validate],
  );

  const onBlur = useCallback(() => {
    setTouched(true);
    if (mode !== 'submit') {
      void validate(valueRef.current);
    }
  }, [mode, validate]);

  const reset = useCallback(
    (nextInitial?: T) => {
      abortRef.current?.abort();
      runIdRef.current += 1;
      const target = nextInitial !== undefined ? nextInitial : baseline;
      setBaseline(target);
      valueRef.current = target;
      setValue(target);
      setError(undefined);
      setTouched(false);
      setValidating(false);
    },
    [baseline],
  );

  return {
    value,
    error,
    touched,
    dirty: !Object.is(value, baseline),
    validating,
    onChange,
    onBlur,
    validate,
    setError,
    reset,
  };
}
