import {
  cloneElement,
  isValidElement,
  useId,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { FieldMessage } from '../../01-atoms/01.10-FieldMessage/FieldMessage';
import './Field.css';

/** Props Field hands to its control. Input, Textarea and Select accept all of them. */
interface ControlProps {
  id?: string;
  invalid?: boolean;
  valid?: boolean;
  required?: boolean;
  disabled?: boolean;
  'aria-describedby'?: string;
  'aria-required'?: boolean;
}

export interface FieldProps extends Omit<ComponentProps<'div'>, 'ref' | 'children'>, Pick<DataApi, 'size' | 'density'> {
  /** One control (Input, Textarea, Select…). Its label stays on the control (floating label, E1). */
  children: ReactElement<ControlProps>;
  /** Help text, shown until there is an error or a success message. */
  hint?: ReactNode;
  /** Error: what failed and how to fix it (B10). Turns the control invalid and is announced. */
  error?: ReactNode;
  /** Positive confirmation (E10): green border and check on the control. */
  success?: ReactNode;
  /** Passed to the control: native `required` + a visible "*" in its floating label (C4.7). */
  required?: boolean;
  disabled?: boolean;
  /** Keep the message line even when empty so nothing below jumps (D2, U13). Default on. */
  reserve?: boolean;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Field (D2): one control + one message line. The line is always reserved, hint, error and
 * success share it (error > success > hint), so validation never shifts the layout.
 * Wiring: id, aria-describedby, invalid/valid and required go to the control automatically.
 * The line is a polite live region, so a new error is read without moving focus.
 */
export function Field({
  children,
  hint,
  error,
  success,
  required,
  disabled,
  reserve = true,
  size,
  density,
  className,
  ref,
  ...rest
}: FieldProps) {
  const auto = useId();
  if (!isValidElement(children)) return null;
  const controlId = children.props.id ?? `${auto}-control`;
  const messageId = `${auto}-message`;
  const hasError = error != null && error !== false && error !== '';
  const hasSuccess = !hasError && success != null && success !== false && success !== '';
  const message = hasError ? error : hasSuccess ? success : hint;
  const tone = hasError ? 'danger' : hasSuccess ? 'success' : 'neutral';
  const empty = message == null || message === false || message === '';

  const control = cloneElement(children, {
    id: controlId,
    invalid: hasError || children.props.invalid,
    valid: hasSuccess || children.props.valid,
    required: required ?? children.props.required,
    disabled: disabled ?? children.props.disabled,
    'aria-describedby': cx(children.props['aria-describedby'], !empty && messageId) || undefined,
  });

  return (
    <div
      {...rest}
      ref={ref}
      className={cx('m-mol-field', className)}
      {...dataApi({ size, density })}
      data-invalid={hasError || undefined}
      data-disabled={disabled || undefined}
    >
      {control}
      <FieldMessage id={messageId} tone={tone} reserve={reserve} aria-live="polite">
        {empty ? null : message}
      </FieldMessage>
    </div>
  );
}
