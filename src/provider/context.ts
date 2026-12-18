import { createContext, useContext } from 'react';
import type { Density, Motion } from '../styles/types';

export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';
export type Direction = 'ltr' | 'rtl';

export interface MaestroContextValue {
  readonly theme: ThemePreference;
  readonly resolvedTheme: ResolvedTheme;
  readonly setTheme: (next: ThemePreference) => void;
  readonly density: Density;
  readonly setDensity: (next: Density) => void;
  readonly motion: Motion;
  readonly setMotion: (next: Motion) => void;
  readonly dir: Direction;
  readonly setDir: (next: Direction) => void;
}

const defaultContext: MaestroContextValue = {
  theme: 'system',
  resolvedTheme: 'light',
  setTheme: () => undefined,
  density: 'comfortable',
  setDensity: () => undefined,
  motion: 'subtle',
  setMotion: () => undefined,
  dir: 'ltr',
  setDir: () => undefined,
};

export const MaestroContext = createContext<MaestroContextValue>(defaultContext);

/** Reads and updates root Maestro settings (theme, density, motion, dir). */
export function useMaestro(): MaestroContextValue {
  return useContext(MaestroContext);
}
