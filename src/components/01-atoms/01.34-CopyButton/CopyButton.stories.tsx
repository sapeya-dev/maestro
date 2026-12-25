import type { Meta, StoryObj } from '@storybook/react-vite';
import { CopyButton } from './CopyButton';

const meta = {
  title: 'Atoms/CopyButton',
  component: CopyButton,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Copies identifiers, IBANs, payment references or links. The copy icon swaps to a check on success or an x on failure, and the result is announced through a polite live region. Uses the async Clipboard API with a textarea fallback. Motion: subtle.',
      },
    },
  },
  args: { value: 'ES91 2100 0418 4502 0005 1332' },
} satisfies Meta<typeof CopyButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const CustomLabels: Story = { args: { label: 'Copy IBAN', copiedLabel: 'IBAN copied' } };
export const Disabled: Story = { args: { disabled: true } };
export const RightToLeft: Story = {
  args: { label: 'نسخ' },
  render: (args) => (
    <div dir="rtl">
      <code>F-2026-0042</code> <CopyButton {...args} />
    </div>
  ),
};
