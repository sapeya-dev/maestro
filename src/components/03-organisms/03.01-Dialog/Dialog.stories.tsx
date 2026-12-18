import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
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
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Open dialog' }));
    const dialog = await within(document.body).findByRole('dialog');
    await expect(dialog).toBeVisible();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
  },
};

export const Danger: Story = {
  args: {
    tone: 'danger',
    title: 'Delete project?',
    description: 'This action cannot be undone.',
  },
  render: Default.render,
};
