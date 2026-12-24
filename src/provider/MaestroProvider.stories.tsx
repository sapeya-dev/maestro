import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../components/01-atoms';
import { MaestroProvider, useMaestro, type ThemePreference } from './index';

const meta = {
  title: 'Providers/MaestroProvider',
  component: MaestroProvider,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Root provider for theme, density, motion, direction, locale and an optional Toaster. ' +
          'target="document" (default) syncs document.documentElement, target="wrapper" scopes a wrapper div, and ' +
          'target="none" writes nothing, for hosts that manage data-theme themselves. Later changes to the theme prop are followed; ' +
          'onThemeChange reports changes made through useMaestro().setTheme. Motion: none.',
      },
    },
  },
} satisfies Meta<typeof MaestroProvider>;
export default meta;
type Story = StoryObj<typeof meta>;

function ThemeControls() {
  const { theme, setTheme } = useMaestro();
  return (
    <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
      <span>Theme: {theme}</span>
      {(['light', 'dark', 'system'] as const).map((t) => (
        <Button key={t} size="sm" variant={theme === t ? 'solid' : 'outline'} onClick={() => setTheme(t)}>
          {t}
        </Button>
      ))}
    </div>
  );
}

export const Default: Story = {
  args: { target: 'wrapper', theme: 'light', children: <ThemeControls /> },
};

/** The host owns data-theme on its own element; Maestro writes nothing to the document. */
export const HostManagedTheme: Story = {
  args: { children: null },
  render: function HostManagedThemeStory() {
    const [theme, setTheme] = useState<ThemePreference>('dark');
    return (
      <div data-theme={theme === 'system' ? undefined : theme} style={{ padding: 'var(--space-4)' }}>
        <MaestroProvider target="none" theme={theme} onThemeChange={setTheme}>
          <ThemeControls />
        </MaestroProvider>
      </div>
    );
  },
};
