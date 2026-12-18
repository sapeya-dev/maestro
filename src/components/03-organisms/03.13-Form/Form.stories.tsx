import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Input } from '../../01-atoms';
import { Form } from './Form';

const meta = {
  title: 'Organisms/Form',
  component: Form,
  tags: ['autodocs'],
  args: {
    submitLabel: 'Create project',
    onSubmit: (e) => {
      e.preventDefault();
    },
    children: null,
  },
} satisfies Meta<typeof Form>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Form {...args}>
      <Input id="project-name" label="Project name" required defaultValue="Maestro" />
      <Input id="project-owner" label="Owner email" type="email" defaultValue="team@morsetechnologies.es" />
    </Form>
  ),
};

export const WithErrorSummary: Story = {
  args: {
    errors: [
      { fieldId: 'err-name', message: 'Project name is required.' },
      { fieldId: 'err-email', message: 'Enter a valid email address.' },
    ],
  },
  render: (args) => (
    <Form {...args}>
      <Input id="err-name" label="Project name" invalid />
      <Input id="err-email" label="Owner email" invalid defaultValue="not-an-email" />
    </Form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Create project' }));
    const errLink = await canvas.findByRole('button', { name: /Project name is required/i });
    await userEvent.click(errLink);
    await expect(canvas.getByLabelText('Project name')).toHaveFocus();
  },
};
