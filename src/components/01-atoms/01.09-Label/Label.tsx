import type { ComponentProps, Ref } from 'react';
import { useLocale } from '../../../i18n';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './Label.css';

export interface LabelProps extends Omit<ComponentProps<'label'>, 'ref'>, Pick<DataApi, 'size' | 'tone'> {
  /** C4.7: pick ONE convention for the product. required shows a mark, optional shows a note. */
  requirement?: 'required' | 'optional';
  optionalText?: string;
  requiredText?: string;
  disabled?: boolean;
  ref?: Ref<HTMLLabelElement>;
}

/** Stand-alone label for controls that are not floating-label fields (sliders, groups, custom widgets). */
export function Label({
  requirement,
  optionalText: optionalTextProp,
  requiredText: requiredTextProp,
  disabled,
  size,
  tone,
  className,
  children,
  ref,
  ...rest
}: LabelProps) {
  const { t } = useLocale();
  const optionalText = optionalTextProp ?? t('common.optional');
  const requiredText = requiredTextProp ?? t('common.required');
  return (
    <label
      {...rest}
      ref={ref}
      className={cx('m-label', className)}
      {...dataApi({ size, tone })}
      data-disabled={disabled || undefined}
    >
      {children}
      {requirement === 'required' && (
        <>
          <span className="m-label-mark" aria-hidden="true">
            *
          </span>
          <span className="m-sr-only">({requiredText})</span>
        </>
      )}
      {requirement === 'optional' && <span className="m-label-note">({optionalText})</span>}
    </label>
  );
}
