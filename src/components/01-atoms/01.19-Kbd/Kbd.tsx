import { useEffect, useState, type ComponentProps, type Ref } from 'react';
import { useLocale, type MessageKey } from '../../../i18n';
import { cx } from '../../../utils/cx';
import './Kbd.css';

export interface KbdProps extends Omit<ComponentProps<'kbd'>, 'ref' | 'children'> {
  /** Keys of the shortcut. "mod" becomes ⌘ on Apple and Ctrl elsewhere (D1). */
  keys: string[];
  size?: 'sm' | 'md';
  ref?: Ref<HTMLElement>;
}

const apple = { mod: '⌘', alt: '⌥', shift: '⇧', ctrl: '⌃', enter: '↩', esc: 'esc' };
const other = { mod: 'Ctrl', alt: 'Alt', shift: 'Shift', ctrl: 'Ctrl', enter: 'Enter', esc: 'Esc' };
const spokenKey: Record<string, MessageKey> = {
  '⌘': 'kbd.cmd',
  '⌥': 'kbd.opt',
  '⇧': 'kbd.shift',
  '⌃': 'kbd.ctrl',
  '↩': 'kbd.enter',
};

/** Keyboard shortcut. SSR renders the non-Apple form; the platform is read after mount. */
export function Kbd({ keys, size, className, ref, ...rest }: KbdProps) {
  const { t } = useLocale();
  const [isApple, setApple] = useState(false);
  useEffect(() => {
    const platform =
      (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ??
      navigator.platform ??
      '';
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setApple(/mac|iphone|ipad/i.test(platform));
  }, []);
  const map = isApple ? apple : other;
  const labels = keys.map((k) => map[k.toLowerCase() as keyof typeof map] ?? (k.length === 1 ? k.toUpperCase() : k));
  return (
    <kbd {...rest} ref={ref} className={cx('m-kbd', className)} data-size={size}>
      {labels.map((l, i) => (
        <kbd key={i} className="m-kbd-key" aria-hidden="true">
          {l}
        </kbd>
      ))}
      <span className="m-sr-only">{labels.map((l) => (spokenKey[l] ? t(spokenKey[l]) : l)).join(' + ')}</span>
    </kbd>
  );
}
