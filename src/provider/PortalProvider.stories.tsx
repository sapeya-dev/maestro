import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, Select } from '../components/01-atoms';
import { Menu, Popover } from '../components/02-molecules';
import { PortalProvider } from './PortalProvider';

const meta = {
  title: 'Providers/PortalProvider',
  component: PortalProvider,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Sets the container descendant overlays (Menu, Popover, Tooltip, Select, Dialog, Sheet, ImageZoom) are portalled into. ' +
          'Use it inside a host modal (so overlays stay in the modal layer and are not inert) or inside a nested data-theme scope ' +
          '(so overlays inherit that scope). Without configuration, overlays render into document.body. ' +
          'Each overlay also accepts a portalContainer prop for a local override. Motion: none (the overlays keep their own motion level).',
      },
    },
  },
} satisfies Meta<typeof PortalProvider>;
export default meta;
type Story = StoryObj<typeof meta>;

function ScopedDemo({ theme }: { theme?: 'light' | 'dark' }) {
  const [container, setContainer] = useState<HTMLElement | null>(null);
  return (
    <div
      ref={setContainer}
      data-theme={theme}
      style={{
        position: 'relative',
        minBlockSize: '18rem',
        padding: 'var(--space-4)',
        background: 'var(--bg-page)',
        color: 'var(--text-primary)',
        borderRadius: 'var(--radius-lg)',
      }}
    >
      <PortalProvider container={container}>
        <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          <Menu
            trigger={<Button>Acciones</Button>}
            items={[
              { id: 'edit', label: 'Editar' },
              { id: 'more', label: 'Más', items: [{ id: 'dup', label: 'Duplicar' }] },
            ]}
          />
          <Popover trigger={<Button variant="outline">Detalle</Button>} label="Detalle">
            Rendered inside the scoped container.
          </Popover>
          <Select
            label="Cliente"
            options={[
              { value: 'a', label: 'Clínica Arce' },
              { value: 'b', label: 'Beta' },
            ]}
          />
        </div>
      </PortalProvider>
    </div>
  );
}

export const NestedDarkScope: Story = {
  args: { children: null },
  render: () => <ScopedDemo theme="dark" />,
};

export const HostContainer: Story = {
  args: { children: null },
  render: () => <ScopedDemo />,
};
