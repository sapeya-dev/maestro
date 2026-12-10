import {
  ArrowRight, Ban, Bell, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, CircleCheck, CircleDashed,
  CircleX, Clock, Copy, Eye, EyeOff, ExternalLink, Heart, Info, Lock, Mail, Minus, Moon, Play, Plus, Search,
  Send, Settings, Star, Sun, Trash2, TriangleAlert, User, X, type LucideIcon, type LucideProps,
  Bed, BellOff, Briefcase, ChartColumn, CircleHelp, Compass, Folder, House, Inbox, Keyboard, LogOut,
  Menu as MenuGlyph, Monitor, Palette, PanelLeft, Sparkles, Users, Volume1, Volume2, VolumeX,
} from 'lucide-react';

/** Lucide has no tilde: same grid, stroke and caps so it sits with the rest (E10: "~" = pending). */
const Tilde = ((props: LucideProps) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M4 14c1.5-3 3.5-4 5.5-2.5s4 3.5 5.5 1.5 2.5-3 5-2" />
  </svg>
)) as unknown as LucideIcon;

export const icons = {
  'arrow-right': ArrowRight, ban: Ban, bell: Bell, check: Check, 'chevron-down': ChevronDown,
  'chevron-left': ChevronLeft, 'chevron-right': ChevronRight, 'chevron-up': ChevronUp,
  'circle-check': CircleCheck, 'circle-dashed': CircleDashed, 'circle-x': CircleX, clock: Clock, copy: Copy,
  eye: Eye, 'eye-off': EyeOff, external: ExternalLink, heart: Heart, info: Info, lock: Lock, mail: Mail,
  minus: Minus, moon: Moon, play: Play, plus: Plus, search: Search, send: Send, settings: Settings, star: Star,
  sun: Sun, tilde: Tilde, trash: Trash2, warning: TriangleAlert, user: User, x: X,
  bed: Bed, 'bell-off': BellOff, briefcase: Briefcase, chart: ChartColumn, help: CircleHelp, compass: Compass,
  folder: Folder, home: House, inbox: Inbox, keyboard: Keyboard, 'log-out': LogOut, menu: MenuGlyph,
  monitor: Monitor, palette: Palette, 'panel-left': PanelLeft, sparkles: Sparkles, users: Users,
  'volume-low': Volume1, volume: Volume2, 'volume-x': VolumeX,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof icons;

/** Glyphs that look off-centre when mathematically centred (E8, B4.5): nudged optically. */
export const opticalShift: Partial<Record<IconName, 'x' | 'y'>> = { play: 'x', send: 'x' };

/** Single-path drawings shared by Checkbox, Switch and the Spinner morph (24×24 grid). */
export const paths = {
  check: 'M4.5 12.5l5 5L19.5 7',
  dash: 'M5.5 12h13',
  x: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
  arc: 'M12 3a9 9 0 1 1-9 9',
} as const;
