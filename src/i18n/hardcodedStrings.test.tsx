import fs from 'node:fs';
import type { ReactNode } from 'react';
import path from 'node:path';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { LocaleProvider } from './LocaleProvider';
import { enMessages, esMessages } from './messages';
import { Sidebar } from '../components/03-organisms/03.03-Sidebar/Sidebar';
import { AppShell } from '../components/03-organisms/03.20-AppShell/AppShell';
import { Carousel } from '../components/03-organisms/03.16-Carousel/Carousel';
import { Chart } from '../components/03-organisms/03.24-Chart/Chart';
import { SettingsPage } from '../components/03-organisms/03.19-SettingsPage/SettingsPage';
import { PullToRefresh } from '../components/03-organisms/03.23-Gestures/Gestures';
import { ReorderList } from '../components/03-organisms/03.14-ReorderList/ReorderList';
import { ConsentBanner } from '../components/03-organisms/03.21-ConsentBanner/ConsentBanner';
import { OnboardingChecklist } from '../components/03-organisms/03.22-Onboarding/Onboarding';

const es = (ui: ReactNode) => render(<LocaleProvider locale="es">{ui}</LocaleProvider>);

describe('built-in strings follow the locale catalogs (#106)', () => {
  it('ships every new key in English and Spanish', () => {
    const keys = Object.keys(enMessages) as Array<keyof typeof enMessages>;
    expect(keys.length).toBe(Object.keys(esMessages).length);
    for (const key of keys) {
      expect(enMessages[key], key).toBeTruthy();
      expect(esMessages[key], key).toBeTruthy();
    }
  });

  it('Sidebar, AppShell and Carousel use Spanish labels under locale="es"', () => {
    es(
      <>
        <Sidebar
          label="Menú"
          collapsible
          sections={[{ id: 'a', items: [{ id: 'x', label: 'Inicio', href: '#x', icon: 'home' }] }]}
        />
        <AppShell sidebar={<nav>Menú</nav>}>Contenido</AppShell>
        <Carousel label="Destacados" slides={[{ id: 's1', label: 'Uno', content: <p>1</p> }]} />
      </>,
    );
    expect(screen.getByRole('button', { name: 'Contraer barra lateral' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ocultar barra lateral' })).toBeInTheDocument();
    expect(screen.getByRole('complementary', { name: 'Navegación lateral' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Diapositiva siguiente' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Paginación de diapositivas' })).toBeInTheDocument();
  });

  it('Chart, SettingsPage, PullToRefresh and ReorderList use Spanish labels under locale="es"', () => {
    es(
      <>
        <Chart kind="bar" title="Ventas" series={[{ id: 'a', name: 'A', data: [{ label: 'Ene', value: 1 }] }]} />
        <SettingsPage
          basics={[{ id: 'b', label: 'Idioma', control: <span>ES</span> }]}
          advanced={[{ id: 'c', label: 'Zona', control: <span>Madrid</span> }]}
        />
        <PullToRefresh onRefresh={() => undefined}>
          <p>Lista</p>
        </PullToRefresh>
        <ReorderList
          label="Orden"
          items={[
            { id: '1', label: 'Uno' },
            { id: '2', label: 'Dos' },
          ]}
          onReorder={() => undefined}
          renderItem={(item) => item.label}
        />
      </>,
    );
    expect(screen.getByRole('button', { name: 'Ver tabla de datos' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Avanzado — 1 más' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Actualizar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bajar Uno' })).toBeInTheDocument();
  });

  it('ConsentBanner and OnboardingChecklist use Spanish defaults under locale="es"', async () => {
    const user = userEvent.setup();
    es(
      <>
        <ConsentBanner storageKey={null} />
        <OnboardingChecklist storageKey={null} tasks={[{ id: 't', label: 'Crea tu empresa' }]} />
      </>,
    );
    expect(screen.getByRole('heading', { name: 'Preferencias de privacidad' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Rechazar todo' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Aceptar todo' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Primeros pasos/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Preferencias' }));
    expect(await screen.findByText('Gestionar preferencias de privacidad')).toBeInTheDocument();
  });

  it('explicit label props still override the catalog', () => {
    es(
      <AppShell sidebar={<nav>Menú</nav>} sidebarLabel="Secciones">
        Contenido
      </AppShell>,
    );
    expect(screen.getByRole('complementary', { name: 'Secciones' })).toBeInTheDocument();
  });

  it('scan: the previously hard-coded strings no longer appear in component sources', () => {
    const banned = [
      'Nada coincide',
      'Prueba con',
      'Contraer barra lateral',
      'Expandir barra lateral',
      "'Show sidebar'",
      "'Hide sidebar'",
      "'Previous slide'",
      "'Next slide'",
      "'Slide pagination'",
      "'Column configuration'",
      "'View data table'",
      'moved to position {',
      "'No items to display'",
      "'You are all caught up.'",
      "'Hide advanced'",
      "'Release to refresh'",
      "'Please review the following fields'",
      "'Confirm via dialog'",
      "'Getting started'",
      "'Privacy preferences'",
      "'Reject all'",
    ];
    const dir = path.resolve(process.cwd(), 'src/components');
    const files: string[] = [];
    const walk = (d: string) => {
      for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
        const full = path.join(d, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.tsx?$/.test(entry.name) && !/\.(test|stories)\./.test(entry.name)) files.push(full);
      }
    };
    walk(dir);
    const hits: string[] = [];
    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      for (const s of banned) if (text.includes(s)) hits.push(`${path.relative(dir, file)}: ${s}`);
    }
    expect(hits).toEqual([]);
  });
});
