import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import rawCss from './StateBoundary.css?raw';
import { normalizeCss } from '../../../test/normalizeCss';
const css = normalizeCss(rawCss);
import { StateBoundary } from './StateBoundary';
import { useOnline } from './online';

afterEach(() => {
  vi.useRealTimers();
});

describe('StateBoundary', () => {
  it('waits 300ms to show a skeleton and keeps the last content on screen', () => {
    vi.useFakeTimers();
    const { container, rerender } = render(<StateBoundary status="loading" preset="list" />);
    expect(container.querySelector('[data-shape]')).toBeNull();
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(container.querySelector('[data-shape]')).toBeInTheDocument();
    rerender(
      <StateBoundary status="loading" preset="list">
        <p>Facturas</p>
      </StateBoundary>,
    );
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByText('Facturas')).toBeInTheDocument();
  });

  it('holds the spinner for 500ms once it has appeared', () => {
    vi.useFakeTimers();
    const { container, rerender } = render(<StateBoundary status="loading" preset="card" />);
    act(() => {
      vi.advanceTimersByTime(300);
    });
    rerender(
      <StateBoundary status="ready" preset="card">
        <p>Listo</p>
      </StateBoundary>,
    );
    expect(screen.getByText('Listo')).toBeInTheDocument();
    expect(container.querySelector('.m-spinner')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(499);
    });
    expect(container.querySelector('.m-spinner')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(container.querySelector('.m-spinner')).toBeNull();
  });

  it('renders empty, error, offline and no-permission, axe', async () => {
    const { baseElement, rerender } = render(<StateBoundary status="empty" title="Sin facturas" />);
    expect(screen.getByRole('heading', { name: 'Sin facturas' })).toBeInTheDocument();
    rerender(<StateBoundary status="error" title="No se pudo cargar" />);
    expect(screen.getByRole('heading', { name: 'No se pudo cargar' })).toBeInTheDocument();
    rerender(<StateBoundary status="offline" title="Sin conexión" />);
    expect(screen.getByRole('heading', { name: 'Sin conexión' })).toBeInTheDocument();
    rerender(<StateBoundary status="no-permission" title="Sin acceso" />);
    expect(await axe(baseElement)).toHaveNoViolations();
  });
});

describe('useOnline', () => {
  it('starts online and flips when the browser goes offline', () => {
    function Probe() {
      const online = useOnline();
      return <p>{online ? 'sí' : 'no'}</p>;
    }
    render(<Probe />);
    expect(screen.getByText('sí')).toBeInTheDocument();
    act(() => {
      window.dispatchEvent(new Event('offline'));
    });
    expect(screen.getByText('no')).toBeInTheDocument();
  });
});

describe('state boundary css', () => {
  it('uses logical props and drops motion when reduced', () => {
    expect(css).toMatch(/min-block-size|gap/);
    expect(css).toMatch(/\[data-reduced-motion="true"\]/);
    expect(css).not.toMatch(/margin-left|padding-left/);
  });
});
