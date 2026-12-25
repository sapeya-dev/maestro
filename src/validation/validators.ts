import type { FieldValidator, FieldErrors, FormSchemaAdapter, SafeParseLike } from './types';

/** Creates a required-field validator for strings, numbers, arrays or booleans. */
export function required<T>(message = 'This field is required'): FieldValidator<T> {
  return (value) => {
    if (value === null || value === undefined) return message;
    if (typeof value === 'string' && value.trim().length === 0) return message;
    if (Array.isArray(value) && value.length === 0) return message;
    // An unchecked acceptance box is a missing answer (#151).
    if (value === false) return message;
    return undefined;
  };
}

/** Creates a minimum-length validator for strings. */
export function minLength(min: number, message = `Must be at least ${min} characters`): FieldValidator<string> {
  return (value) => (value.length > 0 && value.length < min ? message : undefined);
}

/** Creates a maximum-length validator for strings. */
export function maxLength(max: number, message = `Must be at most ${max} characters`): FieldValidator<string> {
  return (value) => (value.length > max ? message : undefined);
}

/** Creates a regular-expression validator for non-empty strings. */
export function pattern(regex: RegExp, message = 'Invalid format'): FieldValidator<string> {
  // g / y regexes advance lastIndex on a match, so reusing them would alternate results.
  // Test a flag-free copy instead, leaving the caller's regex untouched (#152).
  const stable = regex.global || regex.sticky ? new RegExp(regex.source, regex.flags.replace(/[gy]/g, '')) : regex;
  return (value) => (value.length > 0 && !stable.test(value) ? message : undefined);
}

const SIMPLE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Creates a lightweight email format validator for non-empty strings. */
export function email(message = 'Enter a valid email address'): FieldValidator<string> {
  return pattern(SIMPLE_EMAIL, message);
}

/**
 * Adapts any Zod- or Valibot-like schema exposing `safeParse(input)`
 * into a `FormSchemaAdapter` without adding a runtime dependency.
 */
export function fromSafeParse<TValues extends Record<string, unknown>>(
  schema: SafeParseLike<TValues>,
): FormSchemaAdapter<TValues> {
  return (values) => {
    const result = schema.safeParse(values);
    if (result.success) return {};
    const errors: FieldErrors<TValues> = {};
    for (const issue of result.error.issues) {
      const key = issue.path[0];
      if (typeof key === 'string' && !(key in errors)) {
        errors[key as keyof TValues] = issue.message;
      }
    }
    return errors;
  };
}
