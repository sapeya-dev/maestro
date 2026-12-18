import { createContext, use } from 'react';
import { formatMessage, type MessageValues } from './format';
import { enMessages, type MaestroMessages, type MessageKey } from './messages';

/** Active locale context exposed to Maestro components and consumers. */
export interface LocaleContextValue {
  readonly locale: string;
  readonly messages: Readonly<MaestroMessages>;
  readonly t: (key: MessageKey, values?: MessageValues) => string;
}

const defaultTranslate = (key: MessageKey, values?: MessageValues) =>
  formatMessage(enMessages[key], values, 'en');

export const LocaleContext = createContext<LocaleContextValue>({
  locale: 'en',
  messages: enMessages,
  t: defaultTranslate,
});

/** Returns the active locale, resolved message catalog, and `t(key, values)` formatter. */
export function useLocale(): LocaleContextValue {
  return use(LocaleContext);
}
