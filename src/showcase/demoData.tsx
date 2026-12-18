import type { MenuEntry } from '../components/02-molecules';
import { toast } from '../components/02-molecules';

export type Theme = 'light' | 'dark';

/** Account dropdown (reference 4): Profile current, Settings, Theme ›, Upgrade, divider, shortcuts, help, log out. */
export const accountItems = (theme: Theme, setTheme: (t: Theme) => void): MenuEntry[] => [
  { id: 'profile', label: 'Perfil', icon: 'user', current: true },
  { id: 'settings', label: 'Ajustes', icon: 'settings', shortcut: ['mod', ','] },
  {
    id: 'theme',
    label: 'Tema',
    icon: 'palette',
    items: [
      {
        type: 'group',
        id: 'g-theme',
        label: 'Apariencia',
        selection: 'single',
        items: [
          { id: 'light', label: 'Claro', icon: 'sun', checked: theme === 'light', onSelect: () => setTheme('light') },
          { id: 'dark', label: 'Oscuro', icon: 'moon', checked: theme === 'dark', onSelect: () => setTheme('dark') },
        ],
      },
    ],
  },
  { id: 'upgrade', label: 'Mejorar plan', icon: 'sparkles', onSelect: () => toast('Plan Pro: 14 días de prueba') },
  { type: 'separator', id: 's1' },
  { id: 'keys', label: 'Atajos de teclado', icon: 'keyboard', shortcut: ['mod', '/'] },
  { id: 'help', label: 'Centro de ayuda', icon: 'help' },
  { id: 'logout', label: 'Cerrar sesión', icon: 'log-out', onSelect: () => toast('Sesión cerrada') },
];

export const topItems = [
  { id: 'work', label: 'Trabajo', href: '#work' },
  { id: 'about', label: 'Sobre mí', href: '#about' },
  { id: 'play', label: 'Playground', href: '#play' },
  { id: 'res', label: 'Recursos', href: '#res' },
];

export const folderItems = [
  { id: 'overview', label: 'Resumen', href: '#overview' },
  { id: 'invoices', label: 'Facturas', href: '#invoices' },
  { id: 'clients', label: 'Clientes', href: '#clients' },
  { id: 'reports', label: 'Informes', href: '#reports', disabled: true },
];
export const folderEnd = [{ id: 'docs', label: 'Docs', href: '#docs' }];

export const sideSections = [
  {
    id: 'main',
    items: [
      { id: 'home', label: 'Inicio', href: '#home', icon: 'home' as const },
      { id: 'inbox', label: 'Bandeja', href: '#inbox', icon: 'inbox' as const, end: '4' },
      { id: 'stats', label: 'Analítica', href: '#stats', icon: 'chart' as const },
      { id: 'team', label: 'Equipo', href: '#team', icon: 'users' as const },
    ],
  },
  {
    id: 'proj',
    label: 'Proyectos',
    collapsible: true,
    items: [
      { id: 'fenix', label: 'Fenix', href: '#fenix', icon: 'folder' as const },
      { id: 'mecha', label: 'Mecha', href: '#mecha', icon: 'folder' as const },
      { id: 'atlas', label: 'Atlas', href: '#atlas', icon: 'folder' as const, disabled: true },
    ],
  },
];
