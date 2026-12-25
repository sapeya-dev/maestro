import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { LocaleProvider, type MaestroMessages } from '../i18n';
import { Toaster, type ToasterProps } from '../components/02-molecules';
import { PortalProvider } from './PortalProvider';
import type { PortalContainer } from './portalContext';
import type { Density, Motion } from '../styles/types';
import {
  MaestroContext,
  type Direction,
  type MaestroContextValue,
  type ResolvedTheme,
  type ThemePreference,
} from './context';

export interface MaestroProviderProps {
  /** Initial theme preference; later changes to this prop are followed (`'light' | 'dark' | 'system'`). Defaults to `'system'`. */
  theme?: ThemePreference;
  /** Optional `localStorage` key to persist user theme overrides across reloads (SSR-safe). */
  storageKey?: string;
  /** Initial density (`'compact' | 'comfortable' | 'spacious'`). Defaults to `'comfortable'`. */
  density?: Density;
  /** Initial motion level (`'subtle' | 'expressive' | 'none'`). Defaults to `'subtle'`. */
  motion?: Motion;
  /** Optional explicit reduced-motion override written to `data-reduced-motion`. */
  reducedMotion?: boolean;
  /** BCP-47 locale forwarded to `LocaleProvider` (e.g. `'en'`, `'es'`). */
  locale?: string;
  /** Partial message overrides forwarded to `LocaleProvider`. */
  messages?: Partial<MaestroMessages>;
  /** Text direction (`'ltr' | 'rtl'`). Defaults to `'ltr'`. */
  dir?: Direction;
  /**
   * Mounts a root `Toaster` when `true` or given `ToasterProps`.
   * Defaults to `false` so apps mounting their own `Toaster` avoid duplicates.
   */
  toaster?: boolean | ToasterProps;
  /**
   * Where `data-theme`, `data-density`, `data-motion`, and `dir` are applied:
   * - `'document'` (default): syncs `document.documentElement`.
   * - `'wrapper'`: scopes attributes to a wrapper `<div>` (ideal for embedded previews/tests).
   * - `'none'`: renders no wrapper and never writes to `document.documentElement` (or anywhere
   *   else), for hosts that manage `data-theme`, density, motion and `dir` themselves (#102).
   */
  target?: 'document' | 'wrapper' | 'none';
  /**
   * Called when the theme preference changes through `useMaestro().setTheme`, so a host that
   * controls the theme can update its own state. Not called when the `theme` prop itself changes.
   */
  onThemeChange?: (theme: ThemePreference) => void;
  /**
   * Container for descendant overlays (Menu, Popover, Tooltip, Select, Dialog, Sheet, ImageZoom).
   * Same as wrapping the tree in `PortalProvider`. Defaults to `document.body` (#101).
   */
  portalContainer?: PortalContainer;
  children: ReactNode;
}

const MANAGED_ATTRIBUTES = ['data-theme', 'data-density', 'data-motion', 'data-reduced-motion', 'dir'] as const;

const noSubscription = () => () => {};
const serverSnapshot = () => undefined;

function restoreHostAttributes(saved: { current: Record<string, string | null> | null }) {
  if (saved.current === null || typeof document === 'undefined') return;
  const root = document.documentElement;
  for (const [name, value] of Object.entries(saved.current)) {
    if (value === null) root.removeAttribute(name);
    else root.setAttribute(name, value);
  }
  saved.current = null;
}

function readStoredTheme(storageKey?: string): ThemePreference | undefined {
  if (!storageKey || typeof window === 'undefined') return undefined;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
  } catch {
    return undefined;
  }
  return undefined;
}

function readSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Unified root provider for Maestro applications: coordinates theme (including
 * `'system'` + optional persistence), density, motion, text direction, `LocaleProvider`,
 * and an optional `Toaster`.
 */
export function MaestroProvider({
  theme: themeProp,
  storageKey,
  density: initialDensity = 'comfortable',
  motion: initialMotion = 'subtle',
  reducedMotion,
  locale,
  messages,
  dir: initialDir = 'ltr',
  toaster = false,
  target = 'document',
  onThemeChange,
  portalContainer,
  children,
}: MaestroProviderProps) {
  // The stored theme is an external store whose server snapshot is undefined, so hydration renders
  // the theme prop and React then re-renders with the stored theme, without a mismatch (#166).
  const storedTheme = useSyncExternalStore(noSubscription, () => readStoredTheme(storageKey), serverSnapshot);
  const [themeState, setThemeState] = useState<ThemePreference | undefined>(undefined);
  const theme = themeState ?? storedTheme ?? themeProp ?? 'system';
  // Follow later changes of the theme prop (it used to be read only as the initial state, #102).
  // Done during render so the new theme is applied before paint, without an extra effect pass.
  const [prevThemeProp, setPrevThemeProp] = useState(themeProp);
  if (themeProp !== prevThemeProp) {
    setPrevThemeProp(themeProp);
    if (themeProp !== undefined) setThemeState(themeProp);
  }
  const onThemeChangeRef = useRef(onThemeChange);
  useEffect(() => {
    onThemeChangeRef.current = onThemeChange;
  });
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(readSystemTheme);
  const [density, setDensity] = useState<Density>(initialDensity);
  const [motion, setMotion] = useState<Motion>(initialMotion);
  const [dir, setDir] = useState<Direction>(initialDir);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemTheme(e.matches ? 'dark' : 'light');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const setTheme = useCallback(
    (next: ThemePreference) => {
      setThemeState(next);
      onThemeChangeRef.current?.(next);
      if (!storageKey || typeof window === 'undefined') return;
      try {
        window.localStorage.setItem(storageKey, next);
      } catch {
        // Ignore quota / private-mode storage errors
      }
    },
    [storageKey],
  );

  const resolvedTheme: ResolvedTheme = theme === 'system' ? systemTheme : theme;

  // Attributes as the host had them before this provider first wrote to <html>, restored when the
  // provider unmounts or stops targeting the document (#102).
  const hostAttributes = useRef<Record<string, string | null> | null>(null);
  useEffect(() => {
    if (target !== 'document' || typeof document === 'undefined') return;
    const root = document.documentElement;
    if (hostAttributes.current === null) {
      hostAttributes.current = Object.fromEntries(MANAGED_ATTRIBUTES.map((name) => [name, root.getAttribute(name)]));
    }
    root.dataset.theme = resolvedTheme;
    root.dataset.density = density;
    root.dataset.motion = motion;
    root.dir = dir;
    if (reducedMotion !== undefined) {
      root.dataset.reducedMotion = String(reducedMotion);
    }
  }, [target, resolvedTheme, density, motion, dir, reducedMotion]);

  useEffect(() => {
    if (target === 'document') return;
    restoreHostAttributes(hostAttributes);
  }, [target]);

  useEffect(() => () => restoreHostAttributes(hostAttributes), []);

  const ctx = useMemo<MaestroContextValue>(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
      density,
      setDensity,
      motion,
      setMotion,
      dir,
      setDir,
    }),
    [theme, resolvedTheme, setTheme, density, motion, dir],
  );

  const toasterNode = toaster === true ? <Toaster /> : toaster ? <Toaster {...toaster} /> : null;

  const content = (
    <PortalProvider container={portalContainer}>
      <MaestroContext.Provider value={ctx}>
        <LocaleProvider locale={locale} messages={messages}>
          {children}
          {toasterNode}
        </LocaleProvider>
      </MaestroContext.Provider>
    </PortalProvider>
  );

  if (target === 'wrapper') {
    return (
      <div
        data-theme={resolvedTheme}
        data-density={density}
        data-motion={motion}
        data-reduced-motion={reducedMotion !== undefined ? String(reducedMotion) : undefined}
        dir={dir}
      >
        {content}
      </div>
    );
  }

  return content;
}
