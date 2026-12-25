import { createContext, useContext, useId, useRef, type ComponentProps, type ReactNode, type Ref } from 'react';
import { useControllableState } from '../../../hooks/useControllableState';
import { useFormReset } from '../../../hooks/useFormReset';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './Radio.css';

interface GroupCtx {
  name: string;
  value: string | null;
  setValue: (v: string) => void;
  disabled?: boolean;
  invalid?: boolean;
}
const RadioGroupContext = createContext<GroupCtx | null>(null);

export interface RadioGroupProps extends Omit<ComponentProps<'fieldset'>, 'onChange' | 'defaultValue'>, DataApi {
  /** The group's legend (D1: a group has a legend). */
  legend: ReactNode;
  /** Visually hide the legend while keeping it for screen readers. */
  hideLegend?: boolean;
  name?: string;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  orientation?: 'vertical' | 'horizontal';
  invalid?: boolean;
}

/**
 * Radio group on native radios with one name: arrow keys move AND select inside the group,
 * one tab stop (D1). Controlled or uncontrolled.
 */
export function RadioGroup({
  legend,
  hideLegend = false,
  name: nameProp,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  orientation = 'vertical',
  invalid = false,
  disabled,
  tone,
  size,
  density,
  motion,
  className,
  children,
  ...rest
}: RadioGroupProps) {
  const autoName = useId();
  const group = useRef<HTMLFieldSetElement>(null);
  const [value, setValue] = useControllableState<string | null>(
    valueProp,
    defaultValue,
    (v) => v !== null && onValueChange?.(v),
  );
  // Native form reset restores the radios, but not our state or the drawn dots (#153).
  useFormReset(group, () => {
    if (valueProp === undefined) setValue(defaultValue);
  });
  return (
    <fieldset
      {...rest}
      ref={group}
      disabled={disabled}
      className={cx('m-radio-group', className)}
      {...dataApi({ tone, size, density, motion })}
      data-orientation={orientation}
      aria-invalid={invalid || undefined}
    >
      <legend className={cx('m-radio-legend', hideLegend && 'm-sr-only')}>{legend}</legend>
      <div className="m-radio-items">
        <RadioGroupContext.Provider
          value={{ name: nameProp ?? autoName, value, setValue: (v) => setValue(v), disabled, invalid }}
        >
          {children}
        </RadioGroupContext.Provider>
      </div>
    </fieldset>
  );
}

export interface RadioProps extends Omit<ComponentProps<'input'>, 'type' | 'size' | 'ref' | 'value'>, DataApi {
  value: string;
  label: ReactNode;
  ref?: Ref<HTMLInputElement>;
}

/** Own radio (E5): real input underneath, the dot springs in (M1-like, subtle). */
export function Radio({
  value,
  label,
  tone,
  size,
  density,
  motion,
  disabled,
  className,
  onChange,
  checked,
  ref,
  ...rest
}: RadioProps) {
  const group = useContext(RadioGroupContext);
  const isChecked = group ? group.value === value : checked;
  const isDisabled = disabled || group?.disabled;
  return (
    <label
      className={cx('m-radio', className)}
      {...dataApi({ tone, size, density, motion })}
      data-state={isChecked ? 'on' : 'off'}
      data-disabled={isDisabled || undefined}
      data-invalid={group?.invalid || undefined}
    >
      <span className="m-radio-circle">
        <input
          {...rest}
          ref={ref}
          type="radio"
          className="m-native"
          name={group?.name ?? rest.name}
          value={value}
          checked={group ? isChecked : checked}
          disabled={isDisabled}
          onChange={(e) => {
            if (e.target.checked) group?.setValue(value);
            onChange?.(e);
          }}
        />
        <span className="m-radio-dot" aria-hidden="true" />
      </span>
      <span className="m-radio-label">{label}</span>
    </label>
  );
}
