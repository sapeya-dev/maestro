import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  Avatar,
  Badge,
  Button,
  Checkbox,
  Chip,
  Divider,
  IconButton,
  Input,
  Kbd,
  Link,
  NumberInput,
  PasswordInput,
  Progress,
  Radio,
  RadioGroup,
  ScrollArea,
  ScrollMeter,
  Select,
  Skeleton,
  Slider,
  Spinner,
  StatusDot,
  Surface,
  Switch,
  Text,
  Textarea,
  Tooltip,
} from '../components/01-atoms';
import {
  Accordion,
  Alert,
  Breadcrumbs,
  Card,
  Combobox,
  DatePicker,
  Field,
  FileUpload,
  LoadMore,
  Menu,
  OtpInput,
  Pagination,
  Popover,
  Rating,
  SearchField,
  SegmentedControl,
  Stepper,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  TagInput,
  Toaster,
} from '../components/02-molecules';
import {
  BottomNav,
  DangerZone,
  Dialog,
  EmptyState,
  Sheet,
  StateBoundary,
  Table,
  Toolbar,
} from '../components/03-organisms';
import { MaestroProvider } from '../provider';

describe('SSR safety audit across atoms, molecules, organisms and provider (#82)', () => {
  it('renders every core atom with renderToString without runtime errors', () => {
    const html = renderToString(
      <MaestroProvider target="wrapper" theme="system" locale="en">
        <Button>Save</Button>
        <IconButton icon="plus" label="Add" />
        <Input label="Name" defaultValue="Ada" />
        <Textarea label="Notes" defaultValue="Hello" />
        <PasswordInput label="Password" defaultValue="Secret123!" />
        <NumberInput label="Amount" defaultValue={42} />
        <Select label="Role" options={[{ value: 'dev', label: 'Dev' }]} defaultValue="dev" />
        <Checkbox label="Agree" />
        <RadioGroup name="plan" legend="Plan" defaultValue="pro">
          <Radio value="pro" label="Pro" />
        </RadioGroup>
        <Switch label="Alerts" />
        <Slider label="Volume" defaultValue={50} />
        <Badge>New</Badge>
        <Chip>React</Chip>
        <Divider />
        <Spinner label="Loading" />
        <Progress value={60} label="Upload" />
        <Skeleton />
        <Avatar name="Ada Lovelace" />
        <StatusDot status="active" label="Active" />
        <Tooltip content="Info">
          <Button>Hover</Button>
        </Tooltip>
        <Kbd keys={['⌘', 'K']} />
        <Link href="#top">Top</Link>
        <Surface>
          <Text>Card</Text>
        </Surface>
        <ScrollArea label="Notes">
          <ScrollMeter />
          <p>Row</p>
        </ScrollArea>
      </MaestroProvider>,
    );
    expect(html).toContain('m-btn');
    expect(html).toContain('m-scroll-area');
    expect(html).toContain('type="password"');
    expect(html).toContain('m-field');
  });

  it('renders every core molecule with renderToString without runtime errors', () => {
    const html = renderToString(
      <MaestroProvider target="wrapper" locale="es">
        <Field>
          <Input label="Email" />
        </Field>
        <Tabs defaultValue="a">
          <TabList label="Sections">
            <Tab value="a">A</Tab>
          </TabList>
          <TabPanel value="a">Panel A</TabPanel>
        </Tabs>
        <SegmentedControl
          label="View"
          value="list"
          onValueChange={() => undefined}
          options={[
            { value: 'list', label: 'List' },
            { value: 'grid', label: 'Grid' },
          ]}
        />
        <Toaster />
        <Alert title="Notice">Saved</Alert>
        <Breadcrumbs
          items={[
            { id: 'home', label: 'Home', href: '/' },
            { id: 'settings', label: 'Settings' },
          ]}
        />
        <Card title="Summary">
          <Text>Body</Text>
        </Card>
        <Pagination page={1} count={5} totalItems={50} pageSize={10} onPageChange={() => undefined} />
        <LoadMore loaded={10} total={50} onLoadMore={() => undefined} />
        <Accordion items={[{ id: '1', title: 'FAQ', content: 'Answer' }]} />
        <Menu trigger={<Button>Menu</Button>} items={[{ id: 'a', label: 'Edit', onSelect: () => undefined }]} />
        <Popover trigger={<Button>Pop</Button>}>Content</Popover>
        <SearchField label="Search" value="" onValueChange={() => undefined} />
        <Stepper
          steps={[
            { id: '1', label: 'One' },
            { id: '2', label: 'Two' },
          ]}
        />
        <Rating label="Score" value={4} />
        <OtpInput label="Code" length={4} value="" onValueChange={() => undefined} />
        <TagInput label="Tags" value={['ui']} onValueChange={() => undefined} />
        <FileUpload label="Upload" onUpload={() => Promise.resolve()} />
        <Combobox label="City" options={[{ value: 'coruna', label: 'A Coruña' }]} />
        <DatePicker label="Date" />
      </MaestroProvider>,
    );
    expect(html).toContain('m-tabs');
    expect(html).toContain('m-pagination');
    expect(html).toContain('m-load-more');
  });

  it('renders every core organism with renderToString without runtime errors', () => {
    const rows = [{ id: '1', name: 'Maestro' }];
    const html = renderToString(
      <MaestroProvider target="wrapper">
        <Dialog title="Confirm" trigger={<Button>Open</Button>}>
          Body
        </Dialog>
        <Sheet title="Panel" trigger={<Button>Sheet</Button>}>
          Body
        </Sheet>
        <EmptyState title="No items" description="Create one to start." />
        <Toolbar label="Tools">
          <Button>Bold</Button>
        </Toolbar>
        <StateBoundary status="ready">
          <Text>Loaded</Text>
        </StateBoundary>
        <Table<{ id: string; name: string }>
          label="Projects"
          columns={[{ id: 'name', header: 'Name', cell: (r) => r.name }]}
          rows={rows}
          getRowId={(r) => r.id}
        />
        <BottomNav label="Navigation" items={[{ id: 'home', label: 'Home', icon: 'home', href: '/' }]} value="home" />
        <DangerZone title="Delete" description="Permanent." actionLabel="Delete" onConfirm={() => undefined} />
      </MaestroProvider>,
    );
    expect(html).toContain('m-table');
    expect(html).toContain('m-danger-zone');
    expect(html).toContain('m-empty');
  });
});
