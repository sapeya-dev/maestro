import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { setReducedMotion } from '../../../test/setup';
import { Tab, TabList, TabPanel, Tabs } from './Tabs';

function Demo(props: { activation?: 'auto' | 'manual'; onValueChange?: (v: string) => void; dir?: 'rtl' }) {
  return (
    <div dir={props.dir}>
      <Tabs defaultValue="a" activation={props.activation} onValueChange={props.onValueChange}>
        <TabList label="Secciones">
          <Tab value="a">Resumen</Tab>
          <Tab value="b">Facturas</Tab>
          <Tab value="c" disabled>
            Archivo
          </Tab>
          <Tab value="d">Ajustes</Tab>
        </TabList>
        <TabPanel value="a">Panel A</TabPanel>
        <TabPanel value="b">Panel B</TabPanel>
        <TabPanel value="c">Panel C</TabPanel>
        <TabPanel value="d">Panel D</TabPanel>
      </Tabs>
    </div>
  );
}

afterEach(() => setReducedMotion(false));

describe('Tabs', () => {
  it('has APG roles, one tab stop and passes axe', async () => {
    const { container } = render(<Demo />);
    expect(screen.getByRole('tablist', { name: 'Secciones' })).toBeInTheDocument();
    const tabs = screen.getAllByRole('tab');
    expect(tabs.filter((t) => t.tabIndex === 0)).toHaveLength(1);
    expect(screen.getByRole('tabpanel', { name: 'Resumen' })).toHaveTextContent('Panel A');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('arrows select and skip disabled tabs; Home/End; wraps', async () => {
    const onValueChange = vi.fn();
    render(<Demo onValueChange={onValueChange} />);
    await userEvent.tab();
    expect(screen.getByRole('tab', { name: 'Resumen' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Ajustes' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Ajustes' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Resumen' })).toHaveFocus();
    await userEvent.keyboard('{End}');
    await userEvent.keyboard('{Home}');
    expect(onValueChange.mock.calls.map((c) => c[0])).toEqual(['b', 'd', 'a', 'd', 'a']);
    await userEvent.tab();
    expect(screen.getByRole('tabpanel')).toHaveFocus();
  });

  it('manual activation: arrows move focus, Enter selects', async () => {
    render(<Demo activation="manual" />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Facturas' })).toHaveAttribute('aria-selected', 'false');
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('tab', { name: 'Facturas' })).toHaveAttribute('aria-selected', 'true');
  });

  it('mirrors arrows in RTL', async () => {
    render(<Demo dir="rtl" />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Facturas' })).toHaveAttribute('aria-selected', 'true');
  });

  it('reduced motion: the indicator jumps (no Flip tween)', async () => {
    setReducedMotion(true);
    const { container } = render(<Demo />);
    await userEvent.click(screen.getByRole('tab', { name: 'Facturas' }));
    const bar = container.querySelector<HTMLElement>('.m-tabs-indicator')!;
    expect(bar.style.transform).toBe('');
    expect(bar.style.getPropertyValue('--tab-w')).toMatch(/px$/);
  });
});

describe('Tabs · variant="folder"', () => {
  it('draws the selected tab as a folder shape that follows the selection, same APG keyboard, axe', async () => {
    const { container, baseElement } = render(
      <Tabs defaultValue="a" variant="folder">
        <TabList label="Vistas">
          <Tab value="a" icon="compass">
            Explorar
          </Tab>
          <Tab value="b">Proyectos</Tab>
          <Tab value="c" disabled>
            Archivo
          </Tab>
        </TabList>
        <TabPanel value="a">A</TabPanel>
        <TabPanel value="b">B</TabPanel>
        <TabPanel value="c">C</TabPanel>
      </Tabs>,
    );
    expect(container.querySelector('.m-tabs')).toHaveAttribute('data-variant', 'folder');
    const shape = container.querySelector('.m-tabs-indicator');
    expect(shape).toHaveClass('m-folder-shape');
    expect(shape).toHaveAttribute('aria-hidden', 'true');
    screen.getByRole('tab', { name: 'Explorar' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Proyectos' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('B');
    expect(shape).not.toHaveAttribute('data-hidden');
    expect(await axe(baseElement)).toHaveNoViolations();
  });
});

describe('Tabs tab stop when the selected tab is disabled (#149)', () => {
  it('moves the tab stop to the first enabled tab', async () => {
    const { container } = render(
      <Tabs defaultValue="a">
        <TabList label="T">
          <Tab value="a" disabled>
            A
          </Tab>
          <Tab value="b" disabled>
            B
          </Tab>
          <Tab value="c">C</Tab>
        </TabList>
        <TabPanel value="c">PC</TabPanel>
      </Tabs>,
    );
    const tabs = screen.getAllByRole('tab');
    expect(tabs.map((tab) => tab.getAttribute('tabindex'))).toEqual(['-1', '-1', '0']);
    await userEvent.tab();
    expect(tabs[2]).toHaveFocus();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('keeps the selected enabled tab as the tab stop', () => {
    render(
      <Tabs defaultValue="b">
        <TabList label="T">
          <Tab value="a">A</Tab>
          <Tab value="b">B</Tab>
        </TabList>
      </Tabs>,
    );
    expect(screen.getAllByRole('tab').map((tab) => tab.getAttribute('tabindex'))).toEqual(['-1', '0']);
  });
});
