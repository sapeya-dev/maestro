import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Badge, Button, Chip, Input, Surface } from '../components/01-atoms';
import { Alert, SegmentedControl, Tab, TabList, TabPanel, Tabs } from '../components/02-molecules';
import { MaestroProvider } from '../provider';

describe('variants, B5 states, density and B7 API conventions audit (#57, #58, #59, #60)', () => {
  it('#57: propagates variant, size and tone data attributes on core components', () => {
    const { container } = render(
      <div>
        <Button variant="soft" size="lg" tone="accent">
          Action
        </Button>
        <Badge variant="outline" size="sm" tone="success">
          OK
        </Badge>
        <Chip size="md" tone="warning">
          Tag
        </Chip>
        <Alert tone="danger" title="Error">
          Failed
        </Alert>
        <Surface tone="info">Panel</Surface>
      </div>,
    );

    const btn = screen.getByRole('button', { name: 'Action' });
    expect(btn).toHaveAttribute('data-variant', 'soft');
    expect(btn).toHaveAttribute('data-size', 'lg');
    expect(btn).toHaveAttribute('data-tone', 'accent');

    expect(container.querySelector('.m-badge')).toHaveAttribute('data-tone', 'success');
    expect(container.querySelector('.m-chip')).toHaveAttribute('data-tone', 'warning');
    expect(container.querySelector('.m-alert')).toHaveAttribute('data-tone', 'danger');
    expect(container.querySelector('.m-surface')).toHaveAttribute('data-tone', 'info');
  });

  it('#58: honours B5 states (loading/aria-busy, invalid/aria-invalid, disabled, selected)', () => {
    render(
      <div>
        <Button loading>Saving</Button>
        <Button disabled>Blocked</Button>
        <Input label="Email" invalid />
        <Tabs defaultValue="a">
          <TabList label="Sections">
            <Tab value="a">First</Tab>
            <Tab value="b">Second</Tab>
          </TabList>
          <TabPanel value="a">A</TabPanel>
          <TabPanel value="b">B</TabPanel>
        </Tabs>
      </div>,
    );

    expect(screen.getByRole('button', { name: 'Saving' })).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('button', { name: 'Blocked' })).toBeDisabled();
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('tab', { name: 'First' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Second' })).toHaveAttribute('aria-selected', 'false');
  });

  it('#59: propagates compact, comfortable and spacious density across components and provider', () => {
    for (const density of ['compact', 'comfortable', 'spacious'] as const) {
      const { container, unmount } = render(
        <MaestroProvider target="wrapper" density={density}>
          <Button density={density}>Go</Button>
          <Input label="Field" density={density} />
        </MaestroProvider>,
      );
      expect(container.firstElementChild).toHaveAttribute('data-density', density);
      expect(screen.getByRole('button', { name: 'Go' })).toHaveAttribute('data-density', density);
      unmount();
    }
  });

  it('#60: forwards refs to native elements and supports uncontrolled defaultValue', async () => {
    const user = userEvent.setup();
    const btnRef = createRef<HTMLButtonElement>();
    const inputRef = createRef<HTMLInputElement>();

    render(
      <div>
        <Button ref={btnRef}>Ref button</Button>
        <Input ref={inputRef} label="Ref input" defaultValue="Ada" />
        <SegmentedControl
          label="Mode"
          defaultValue="a"
          options={[
            { value: 'a', label: 'Alpha' },
            { value: 'b', label: 'Beta' },
          ]}
        />
      </div>,
    );

    expect(btnRef.current).toBeInstanceOf(HTMLButtonElement);
    expect(inputRef.current).toBeInstanceOf(HTMLInputElement);
    expect(inputRef.current?.value).toBe('Ada');

    await user.click(screen.getByRole('radio', { name: 'Beta' }));
    expect(screen.getByRole('radio', { name: 'Beta' })).toHaveAttribute('aria-checked', 'true');
  });
});
