import type { Meta, StoryObj } from '@storybook/react-vite';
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
};

export const FolderVariant: Story = {
  args: { variant: 'folder' },
  render: Line.render,
};
