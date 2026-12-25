import type { Meta, StoryObj } from '@storybook/react-vite';
import { Amount } from './Amount';

const meta = {
  title: 'Intl/Amount',
  component: Amount,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Money amount in the reader language with tabular figures and no line break. Pass the exact decimal string from the API to keep every digit; negative amounts keep their locale sign. Motion: none.',
      },
    },
  },
  args: { value: '1210.00', currency: 'EUR', locale: 'es-ES' },
} satisfies Meta<typeof Amount>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Negative: Story = { args: { value: '-121.00' } };
export const LargeExactDecimal: Story = { args: { value: '12345678901234567.89' } };
export const UnitPrice: Story = { args: { value: '0.123456', options: { maximumFractionDigits: 6 } } };
export const Column: Story = {
  render: (args) => (
    <div style={{ display: 'grid', justifyItems: 'end', gap: 'var(--space-1)' }}>
      <Amount {...args} value="1000.00" />
      <Amount {...args} value="210.00" />
      <Amount {...args} value="1210.00" />
      <Amount {...args} value="-1210.00" />
    </div>
  ),
};
