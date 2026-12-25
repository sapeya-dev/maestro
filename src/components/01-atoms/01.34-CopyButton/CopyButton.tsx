import { useState, type Ref } from 'react';
import { useClipboard } from '../../../hooks/useClipboard';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { IconButton, type IconButtonProps } from '../01.25-IconButton/IconButton';
import './CopyButton.css';

export interface CopyButtonProps extends Omit<
  IconButtonProps,
  'icon' | 'label' | 'onClick' | 'status' | 'value' | 'onCopy' | 'onError'
> {
  /** Text to copy, or a function that returns it when the button is activated. */
  value: string | (() => string);
  /** Accessible name. Defaults to the locale catalog ("Copy" / "Copiar"). */
  label?: string;
  /** Announced and shown as a tooltip after a successful copy. Defaults to "Copied" / "Copiado". */
  copiedLabel?: string;
  /** Announced after a failed copy. Defaults to "Could not copy" / "No se pudo copiar". */
  errorLabel?: string;
  /** Milliseconds the success or error feedback stays visible. Default 2000. */
  timeout?: number;
  onCopy?: (value: string) => void;
  onError?: (value: string) => void;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * CopyButton atom (#113). Copies identifiers, IBANs, payment references or links.
 * The copy icon swaps to a check on success or an x on failure, and the result is announced
 * through a polite live region. Works with click, Enter and Space. Motion: subtle.
 */
export function CopyButton({
  value,
  label: labelProp,
  copiedLabel: copiedLabelProp,
  errorLabel: errorLabelProp,
  timeout = 2000,
  onCopy,
  onError,
  className,
  tooltip = true,
  ref,
  ...rest
}: CopyButtonProps) {
  const { t } = useLocale();
  const label = labelProp ?? t('copyButton.copy');
  const copiedLabel = copiedLabelProp ?? t('copyButton.copied');
  const errorLabel = errorLabelProp ?? t('copyButton.failed');
  const { copy, copied, error } = useClipboard({ timeout });
  const [announce, setAnnounce] = useState({ message: '', count: 0 });

  // A new key remounts the message text on every copy, so copying the same value again
  // changes the live region and is announced again (#199).
  const announceResult = (message: string) => setAnnounce((prev) => ({ message, count: prev.count + 1 }));

  const onClick = async () => {
    const text = typeof value === 'function' ? value() : value;
    const ok = await copy(text);
    announceResult(ok ? copiedLabel : errorLabel);
    if (ok) onCopy?.(text);
    else onError?.(text);
  };

  return (
    <span className="m-copy">
      <IconButton
        {...rest}
        ref={ref}
        icon={copied ? 'check' : error ? 'x' : 'copy'}
        label={copied ? copiedLabel : label}
        tooltip={tooltip}
        data-state={copied ? 'copied' : error ? 'error' : undefined}
        className={cx('m-copy-button', className)}
        onClick={onClick}
      />
      <span className="m-sr-only" aria-live="polite">
        <span key={announce.count}>{announce.message}</span>
      </span>
    </span>
  );
}
