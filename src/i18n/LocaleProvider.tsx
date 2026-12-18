import { useMemo, type ReactNode } from 'react';
import { LocaleContext, type LocaleContextValue } from './context';
import { formatMessage } from './format';
import {
  builtinCatalogs,
  enMessages,
  type MaestroMessages,
  type MessageCatalog,
} from './messages';

export interface LocaleProviderProps {
  /** BCP 47 locale tag (e.g. "en", "es", "es-ES"). Defaults to "en". */
  locale?: string;
  /** Partial message overrides merged on top of the resolved catalog. */
  messages?: MessageCatalog;
  /** Optional text direction applied to a wrapper element when specified. */
  dir?: 'ltr' | 'rtl';
  children: ReactNode;
}

function resolveCatalog(locale: string): Readonly<MaestroMessages> {
  const normalized = locale.toLowerCase();
  if (builtinCatalogs[normalized]) return builtinCatalogs[normalized];
  const base = normalized.split('-')[0];
  return builtinCatalogs[base] ?? enMessages;
}

/**
 * Provides locale and translated message catalogs to Maestro components (C11, B10).
 * Defaults to English when omitted; ships English and Spanish catalogs out of the box
 * and merges any custom `messages` overrides on top.
 */
export function LocaleProvider({ locale = 'en', messages, dir, children }: LocaleProviderProps) {
  const value = useMemo<LocaleContextValue>(() => {
    const base = resolveCatalog(locale);
    const merged: Readonly<MaestroMessages> = messages ? { ...base, ...messages } : base;
    return {
      locale,
      messages: merged,
      t: (key, values) => formatMessage(merged[key], values, locale),
    };
  }, [locale, messages]);

  if (dir) {
    return (
      <LocaleContext value={value}>
        <div dir={dir}>{children}</div>
      </LocaleContext>
    );
  }
  return <LocaleContext value={value}>{children}</LocaleContext>;
}
