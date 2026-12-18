/** Result of a synchronous or asynchronous field validator. `undefined` / `null` means valid. */
export type ValidationResult = string | undefined | null;

/** Field-level validator supporting sync or async checks with abort cancellation. */
export type FieldValidator<T> = (
  value: T,
  ctx: { readonly signal: AbortSignal },
) => ValidationResult | Promise<ValidationResult>;

/** When a field validates automatically. Defaults to `'blur-then-live'`. */
export type ValidationMode = 'blur-then-live' | 'change' | 'submit';

/** Schema-agnostic error map returned by form-level schema adapters. */
export type FieldErrors<TValues extends Record<string, unknown>> = Partial<Record<keyof TValues, string>>;

/** Form-level schema adapter (works with Zod, Valibot, or custom validators with zero runtime deps). */
export type FormSchemaAdapter<TValues extends Record<string, unknown>> = (
  values: TValues,
) => FieldErrors<TValues> | Promise<FieldErrors<TValues>>;

/** Minimal shape compatible with Zod / Valibot `safeParse`. */
export interface SafeParseLike<TValues> {
  safeParse(input: unknown):
    | { readonly success: true; readonly data?: TValues }
    | {
        readonly success: false;
        readonly error: {
          readonly issues: ReadonlyArray<{
            readonly path: ReadonlyArray<PropertyKey>;
            readonly message: string;
          }>;
        };
      };
}
