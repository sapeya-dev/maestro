import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../../01-atoms';
import { Dialog } from './Dialog';

const meta = {
  title: 'Organisms/Dialog',
  component: Dialog,
  tags: ['autodocs'],
  args: {
    title: 'Archive workspace?',
    description: 'Archived workspaces become read-only and can be restored anytime.',
    tone: 'neutral',
    size: 'md',
    dismissible: true,
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Dialog
      {...args}
      trigger={<Button>Open dialog</Button>}
      footer={(close) => (
        <>
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button tone="accent" onClick={close}>
            Archive
          </Button>
        </>
      )}
    >
      <p>All active pipelines will pause cleanly before archiving.</p>
    </Dialog>
  ),
};

export const DangerConfirmation: Story = {
  args: {
    title: 'Delete production token?',
    description: 'Services using this token will lose access immediately.',
    tone: 'danger',
    dismissible: false,
  },
  render: (args) => (
    <Dialog
      {...args}
      trigger={<Button tone="danger">Delete token</Button>}
      footer={(close) => (
        <>
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button tone="danger" onClick={close}>
            Delete token
          </Button>
        </>
      )}
    />
  ),
};
