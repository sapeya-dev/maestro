import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input } from './Input';

const meta = {
  title: 'Atoms/Input',
  component: Input,
  tags: ['autodocs'],
  args: {
    label: 'Project name',
    size: 'md',
    disabled: false,
    invalid: false,
    valid: false,
    clearable: false,
  },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Clearable: Story = {
  args: { label: 'Search query', defaultValue: 'Maestro UI', clearable: true },
};

export const Valid: Story = {
  args: { label: 'Work email', defaultValue: 'team@morsetechnologies.es', valid: true },
};

export const Invalid: Story = {
  args: { label: 'Work email', defaultValue: 'invalid-email', invalid: true },
};

export const Disabled: Story = {
  args: { label: 'API key', defaultValue: 'mk_live_readonly', disabled: true },
};
