import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { Alert } from './components/02-molecules/02.21-Alert/Alert';
import { Pagination } from './components/02-molecules/02.09-Pagination/Pagination';
import { Sidebar } from './components/03-organisms/03.03-Sidebar/Sidebar';
import { MaestroProvider } from './provider/MaestroProvider';
import { useMaestro } from './provider/context';

async function hydrate(node: React.ReactElement, setup: () => void) {
  localStorage.clear();
  const html = renderToString(node);
  setup();
  const el = document.createElement('div');
  el.innerHTML = html;
  document.body.appendChild(el);
  const errors: string[] = [];
  await act(async () => {
    hydrateRoot(el, node, { onRecoverableError: (e) => errors.push(String((e as Error).message)) });
  });
  return { el, errors };
}

function Probe() {
  const m = useMaestro();
  return <span data-probe>{m.theme}</span>;
}

afterEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

describe('persisted state and hydration (#166)', () => {
  it('hydrates a collapsed Sidebar without a mismatch and then collapses it', async () => {
    const { el, errors } = await hydrate(
      <Sidebar
        label="Nav"
        sections={[{ id: 's', items: [{ id: 'a', label: 'A', href: '#a', icon: 'home' }] }]}
        storageKey="sb-166"
      />,
      () => localStorage.setItem('sb-166', 'collapsed'),
    );
    expect(errors).toEqual([]);
    expect(el.querySelector('[data-collapsed]')).not.toBeNull();
    el.remove();
  });

  it('hydrates a dismissed Alert without a mismatch and then hides it', async () => {
    const { el, errors } = await hydrate(<Alert storageKey="al-166">Saved</Alert>, () =>
      localStorage.setItem('al-166', '1'),
    );
    expect(errors).toEqual([]);
    expect(el.textContent).toBe('');
    el.remove();
  });

  it('hydrates Pagination without a mismatch and then uses the stored page size', async () => {
    const { el, errors } = await hydrate(
      <Pagination count={100} pageSizes={[10, 25, 50]} defaultPageSize={10} storageKey="pg-166" />,
      () => localStorage.setItem('pg-166', '50'),
    );
    expect(errors).toEqual([]);
    expect((el.querySelector('select') as HTMLSelectElement).value).toBe('50');
    el.remove();
  });

  it('hydrates MaestroProvider without a mismatch and then applies the stored theme', async () => {
    const doc = await hydrate(
      <MaestroProvider theme="light" storageKey="th-166">
        <Probe />
      </MaestroProvider>,
      () => localStorage.setItem('th-166', 'dark'),
    );
    expect(doc.errors).toEqual([]);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    doc.el.remove();

    const wrapper = await hydrate(
      <MaestroProvider theme="light" storageKey="th-166" target="wrapper">
        <span>x</span>
      </MaestroProvider>,
      () => localStorage.setItem('th-166', 'dark'),
    );
    expect(wrapper.errors).toEqual([]);
    expect(wrapper.el.firstElementChild).toHaveAttribute('data-theme', 'dark');
    wrapper.el.remove();
  });
});
