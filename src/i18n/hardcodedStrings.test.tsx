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
import { DateRangePicker } from '../components/02-molecules/02.23-DatePicker/DatePicker';
import { DataGrid } from '../components/03-organisms/03.25-DataGrid/DataGrid';
import { Table } from '../components/03-organisms/03.09-Table/Table';
import { SwipeRow } from '../components/03-organisms/03.23-Gestures/Gestures';
import { Timeline } from '../components/03-organisms/03.26-Timeline/Timeline';
import { FileUpload } from '../components/02-molecules/02.24-FileUpload/FileUpload';
import { OtpInput } from '../components/02-molecules/02.25-OtpInput/OtpInput';
import { Rating } from '../components/02-molecules/02.28-Rating/Rating';
import { Progress } from '../components/01-atoms/01.16-Progress/Progress';
import { RangeSlider } from '../components/01-atoms/01.08-Slider/RangeSlider';
import { OnboardingTour } from '../components/03-organisms/03.22-Onboarding/Onboarding';
import { ConsentBanner } from '../components/03-organisms/03.21-ConsentBanner/ConsentBanner';
import { Avatar } from '../components/01-atoms/01.13-Avatar/Avatar';
import { OnboardingChecklist } from '../components/03-organisms/03.22-Onboarding/Onboarding';
import { StateBoundary } from '../components/03-organisms/03.08-StateBoundary/StateBoundary';
import { DangerZone } from '../components/03-organisms/03.12-DangerZone/DangerZone';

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

  it('DateRangePicker, DataGrid, Table, SwipeRow and Timeline leftovers follow the catalog (#111)', async () => {
    const user = userEvent.setup();
    const grid = {
      label: 'Registros',
      columns: [{ id: 'name', header: 'Nombre', accessor: (r: { id: string; name: string }) => r.name }],
      rows: [
        { id: '1', name: 'Uno' },
        { id: '2', name: 'Dos' },
      ],
      getRowId: (r: { id: string }) => r.id,
      page: 1,
      pageSize: 1,
      onPageChange: () => undefined,
    };
    const table = (
      <Table
        label="Facturas"
        columns={[{ id: 'n', header: 'Número', cell: (r: { id: string }) => r.id }]}
        rows={[{ id: 'F-1' }]}
        getRowId={(r: { id: string }) => r.id}
        actions={() => <button type="button">Ver</button>}
      />
    );
    es(
      <>
        <DateRangePicker label="Periodo" today={{ year: 2026, month: 3, day: 15 }} />
        <DataGrid {...grid} />
        {table}
        <SwipeRow actionLabel="Archivar" onAction={() => undefined} onUndo={() => undefined}>
          <p>Fila</p>
        </SwipeRow>
        <Timeline
          label="Historial"
          items={[
            { id: 'a', title: 'Emitida', tone: 'success', state: 'current' },
            { id: 'b', title: 'Cobrada', state: 'pending' },
          ]}
        />
        <Timeline label="Vacío" items={[]} />
      </>,
    );
    await user.click(screen.getByRole('button', { name: 'Elegir Periodo' }));
    expect(await screen.findByRole('button', { name: 'Hoy' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Últimos 7 días' })).toBeInTheDocument();
    expect(screen.getByText(/Página 1 de/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeInTheDocument();
    expect(screen.getByText('Acciones')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Archivar' }));
    expect(screen.getByRole('button', { name: 'Deshacer' })).toBeInTheDocument();
    expect(screen.getByText('Correcto, actual')).toBeInTheDocument();
    expect(screen.getByText('Evento, pendiente')).toBeInTheDocument();
    expect(screen.getByText('Aún no hay actividad')).toBeInTheDocument();
  });

  it('the same leftovers render in English by default (#111)', async () => {
    const user = userEvent.setup();
    render(<DateRangePicker label="Period" today={{ year: 2026, month: 3, day: 15 }} />);
    await user.click(screen.getByRole('button', { name: 'Choose Period' }));
    expect(await screen.findByRole('button', { name: 'Today' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Last 7 days' })).toBeInTheDocument();
    render(<Timeline label="History" items={[{ id: 'a', title: 'Issued', tone: 'success', state: 'current' }]} />);
    expect(screen.getByText('Success, current')).toBeInTheDocument();
  });

  it('FileUpload row status and cancel/retry labels follow the catalog (#118)', async () => {
    const user = userEvent.setup();
    const hang = () => new Promise<void>(() => {});
    const fail = async () => {
      throw new Error('boom');
    };
    es(
      <>
        <FileUpload label="Subir" onUpload={hang} />
        <FileUpload label="Fallar" onUpload={fail} />
      </>,
    );
    const inputs = [...document.querySelectorAll<HTMLInputElement>('input[type="file"]')];
    await user.upload(inputs[0]!, new File(['x'], 'nota.txt', { type: 'text/plain' }));
    await user.upload(inputs[1]!, new File(['x'], 'roto.txt', { type: 'text/plain' }));
    expect(await screen.findByRole('button', { name: 'Cancelar nota.txt' })).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Reintentar roto.txt' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cancelar nota.txt' }));
    expect(screen.getByText('Cancelado')).toBeInTheDocument();
  });

  it('FileUpload shows Done in English by default (#118)', async () => {
    const user = userEvent.setup();
    render(<FileUpload label="Upload" onUpload={async () => {}} />);
    await user.upload(
      document.querySelector<HTMLInputElement>('input[type="file"]')!,
      new File(['x'], 'a.txt', { type: 'text/plain' }),
    );
    expect(await screen.findByText('Done')).toBeInTheDocument();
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
      'Últimos 7 días',
      'Acciones',
      'No activity yet',
      'Page {page} of',
      "'Listo'",
      "'Cancelado'",
      'Cancelar ${',
      'Reintentar ${',
      'Puedes reenviar',
      'minimum`',
      'maximum`',
      "'fila'",
      'Tour step',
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

describe('built-in strings follow the locale catalogs (#124)', () => {
  it('OtpInput, Rating, Progress, RangeSlider, Table and OnboardingTour speak Spanish under locale="es"', () => {
    es(
      <>
        <OtpInput label="Código" cooldown={30} onResend={() => {}} />
        <Rating label="Valoración" defaultValue={3} />
        <Rating label="Media" defaultValue={3} readOnly />
        <Progress label="Pasos" value={3} max={5} format="steps" />
        <RangeSlider label="Precio" />
        <Table
          label="Facturas"
          columns={[{ id: 'n', header: 'Número', cell: () => <span>x</span> }]}
          rows={[{ id: '1' }]}
          getRowId={(row) => row.id}
        />
        <OnboardingTour open steps={[{ id: '1', title: 'Paleta', body: 'Pulsa Cmd+K.' }]} onFinish={() => {}} />
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'Código, 1 de 6' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Reenviar código en \d+ s/ })).toBeInTheDocument();
    expect(screen.getByText(/Puedes reenviar en \d+ segundos/)).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '3 de 5' })).toBeInTheDocument();
    expect(screen.getByRole('slider', { name: 'Media' })).toHaveAttribute('aria-valuetext', '3 de 5');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '3 de 5');
    expect(screen.getByLabelText('Precio mínimo')).toBeInTheDocument();
    expect(screen.getByLabelText('Precio máximo')).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Seleccionar fila' })).toBeInTheDocument();
    expect(screen.getByRole('complementary', { name: 'Paso 1 de 1 del tour: Paleta' })).toBeInTheDocument();
  });

  it('the same components speak English by default', () => {
    render(
      <>
        <OtpInput label="Code" cooldown={30} onResend={() => {}} />
        <Rating label="Score" defaultValue={3} />
        <Progress label="Steps" value={3} max={5} format="steps" />
        <RangeSlider label="Price" />
        <OnboardingTour open steps={[{ id: '1', title: 'Palette', body: 'Press Cmd+K.' }]} onFinish={() => {}} />
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'Code, 1 of 6' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Resend code in \d+ s/ })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '3 of 5' })).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '3 of 5');
    expect(screen.getByLabelText('Price minimum')).toBeInTheDocument();
    expect(screen.getByRole('complementary', { name: 'Tour step 1 of 1: Palette' })).toBeInTheDocument();
  });

  it('OnboardingChecklist resume button follows the locale (#167)', async () => {
    const user = userEvent.setup();
    localStorage.clear();
    es(<OnboardingChecklist storageKey={null} tasks={[{ id: 't', label: 'Crea tu empresa' }]} />);
    await user.click(screen.getByRole('button', { name: 'Descartar' }));
    expect(screen.getByRole('button', { name: 'Reanudar la lista (0/1)' })).toBeInTheDocument();
    expect(screen.queryByText(/Resume checklist/)).toBeNull();
  });

  it('Avatar status labels follow the locale and statusLabels still wins (#168)', () => {
    render(
      <>
        <Avatar name="Ana" status="busy" />
        <LocaleProvider locale="es">
          <Avatar name="Luis" status="online" />
        </LocaleProvider>
        <Avatar name="Eva" status="away" statusLabels={{ away: 'Idle' }} />
      </>,
    );
    expect(screen.getByRole('img', { name: 'Ana, Busy' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Luis, Disponible' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Eva, Idle' })).toBeInTheDocument();
  });

  it('StateBoundary partial notice and error titles follow the locale (#175)', () => {
    const { container, unmount } = render(
      <StateBoundary status="partial">
        <p>data</p>
      </StateBoundary>,
    );
    expect(container.textContent).toBe('dataSome data could not be loaded.');
    unmount();
    es(<StateBoundary status="partial">data</StateBoundary>);
    expect(screen.getByText('Algunos datos no se pudieron cargar.')).toBeInTheDocument();
  });
});

describe('DangerZone built-in strings follow the locale catalogs (#211)', () => {
  it('uses Spanish defaults under locale="es"', async () => {
    const user = userEvent.setup();
    es(
      <DangerZone
        title="Borrar"
        description="Se perderá todo"
        actionLabel="Borrar proyecto"
        confirmText="ACME"
        onConfirm={() => undefined}
      />,
    );
    expect(screen.getByLabelText('Escribe "ACME" para desbloquear')).toBeInTheDocument();
    expect(screen.queryByText(/Type "ACME"/)).toBeNull();
    await user.type(screen.getByLabelText('Escribe "ACME" para desbloquear'), 'ACME');
    await user.click(screen.getByRole('button', { name: 'Borrar proyecto' }));
    expect(document.querySelector('.m-danger-zone-sr')).toHaveTextContent(
      'Borrar proyecto: diálogo de confirmación abierto',
    );
  });

  it('keeps English defaults and the confirmInputLabel override', () => {
    render(
      <DangerZone
        title="Delete"
        description="Everything will be lost"
        actionLabel="Delete project"
        confirmText="ACME"
        onConfirm={() => undefined}
      />,
    );
    expect(screen.getByLabelText('Type "ACME" to unlock')).toBeInTheDocument();
    render(
      <DangerZone
        title="Delete"
        description="Everything will be lost"
        actionLabel="Delete project"
        confirmText="ACME"
        confirmInputLabel="Custom label"
        onConfirm={() => undefined}
      />,
    );
    expect(screen.getByLabelText('Custom label')).toBeInTheDocument();
  });
});
