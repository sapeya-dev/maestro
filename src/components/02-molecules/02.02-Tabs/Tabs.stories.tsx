import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Tab, TabList, TabPanel, Tabs } from './Tabs';

const meta = {
  title: 'Molecules/Tabs',
  component: Tabs,
  tags: ['autodocs'],
  args: {
    defaultValue: 'overview',
    variant: 'line',
    activation: 'auto',
  },
  argTypes: {
    variant: { control: 'select', options: ['line', 'folder'] },
    activation: { control: 'select', options: ['auto', 'manual'] },
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Line: Story = {
  render: (args) => (
    <Tabs {...args}>
      <TabList label="Project sections">
        <Tab value="overview">Overview</Tab>
        <Tab value="telemetry">Telemetry</Tab>
        <Tab value="audit">Audit log</Tab>
      </TabList>
      <TabPanel value="overview">System overview and key health indicators.</TabPanel>
      <TabPanel value="telemetry">Live sensor throughput and inference latency.</TabPanel>
      <TabPanel value="audit">Recent operator actions and policy checks.</TabPanel>
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const telemetryTab = canvas.getByRole('tab', { name: 'Telemetry' });
    await userEvent.click(telemetryTab);
    await expect(telemetryTab).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByText(/Live sensor throughput/i)).toBeVisible();
  },
};

export const Folder: Story = {
  args: { variant: 'folder' },
  render: Line.render,
};
