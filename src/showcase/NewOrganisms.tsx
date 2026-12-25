import { useState, type FormEvent } from 'react';
import { Button, CopyButton, Input, Switch, Text } from '../components/01-atoms';
import { DescriptionList, PageHeader, SegmentedControl } from '../components/02-molecules';
import { Amount } from '../intl';
import {
  AppShell,
  Carousel,
  Chart,
  ConsentBanner,
  DataGrid,
  Form,
  NotificationCenter,
  OnboardingChecklist,
  SettingsPage,
  Timeline,
  TreeView,
  type ChartKind,
  type ChartSeries,
  type DataGridColumn,
  type FormErrorItem,
  type NotificationItem,
  type TreeNode,
} from '../components/03-organisms';
import { Section } from './parts';

interface DeviceRow {
  id: string;
  hostname: string;
  plant: string;
  fps: number;
  status: string;
}

const CHART_SERIES: ChartSeries[] = [
  {
    id: 'throughput',
    name: 'Rendimiento',
    data: [
      { label: 'Lun', value: 120 },
      { label: 'Mar', value: 180 },
      { label: 'Mié', value: 165 },
      { label: 'Jue', value: 210 },
      { label: 'Vie', value: 245 },
    ],
  },
  {
    id: 'baseline',
    name: 'Referencia',
    data: [
      { label: 'Lun', value: 100 },
      { label: 'Mar', value: 130 },
      { label: 'Mié', value: 140 },
      { label: 'Jue', value: 155 },
      { label: 'Vie', value: 170 },
    ],
  },
];

const GRID_COLUMNS: DataGridColumn<DeviceRow>[] = [
  { id: 'hostname', header: 'Equipo', pinned: true, sortable: true, filterable: true, accessor: (r) => r.hostname },
  { id: 'plant', header: 'Planta', sortable: true, filterable: true, accessor: (r) => r.plant },
  { id: 'fps', header: 'FPS', numeric: true, sortable: true, accessor: (r) => r.fps },
  { id: 'status', header: 'Estado', filterable: true, editable: true, accessor: (r) => r.status },
];

const PLANTS = ['A Coruña', 'Vigo', 'Madrid', 'Bilbao'];
const STATUSES = ['En línea', 'Calibrando', 'En espera'];
const GRID_ROWS: DeviceRow[] = Array.from({ length: 200 }, (_, i) => ({
  id: `dev-${i + 1}`,
  hostname: `cam-edge-${String(i + 1).padStart(3, '0')}`,
  plant: PLANTS[i % PLANTS.length],
  fps: 30 + (i % 31),
  status: STATUSES[i % STATUSES.length],
}));

const TREE_NODES: TreeNode[] = [
  {
    id: 'components',
    label: 'components',
    children: [
      {
        id: 'atoms',
        label: '01-atoms',
        children: [
          { id: 'button', label: 'Button.tsx' },
          { id: 'input', label: 'Input.tsx' },
        ],
      },
      {
        id: 'organisms',
        label: '03-organisms',
        children: [
          { id: 'chart', label: 'Chart.tsx' },
          { id: 'datagrid', label: 'DataGrid.tsx' },
        ],
      },
    ],
  },
  { id: 'styles', label: 'styles/tokens.css' },
];

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    group: 'Hoy',
    title: 'Deriva de modelo en Línea 04',
    description: 'La confianza bajó un 4,2 % en la última hora.',
    read: false,
    timestamp: 'hace 5 min',
  },
  {
    id: 'n2',
    group: 'Hoy',
    title: 'Versión v0.1.0 lista para revisar',
    read: false,
    timestamp: 'hace 1 h',
  },
  {
    id: 'n3',
    group: 'Ayer',
    title: 'Copia de seguridad semanal completada',
    read: true,
    timestamp: 'Ayer',
  },
];

const CAROUSEL_SLIDES = [
  {
    id: 's1',
    label: 'Tokens',
    content: (
      <div className="sc-carousel-slide">
        <Text variant="label">Tokens de diseño</Text>
        <Text variant="body-sm" tone="secondary">
          Fuente única en CSS con temas claro y oscuro anidados y densidad adaptable.
        </Text>
      </div>
    ),
  },
  {
    id: 's2',
    label: 'Movimiento',
    content: (
      <div className="sc-carousel-slide">
        <Text variant="label">Coreografía GSAP</Text>
        <Text variant="body-sm" tone="secondary">
          Respeta prefers-reduced-motion y el atributo data-motion en todo el sistema.
        </Text>
      </div>
    ),
  },
  {
    id: 's3',
    label: 'Accesibilidad',
    content: (
      <div className="sc-carousel-slide">
        <Text variant="label">Accesibilidad APG</Text>
        <Text variant="body-sm" tone="secondary">
          Navegación por teclado, objetivos táctiles de 44 px y contraste WCAG 2.1 AA.
        </Text>
      </div>
    ),
  },
];

export function NewOrganisms() {
  return (
    <>
      <ChartSection />
      <DataGridSection />
      <FormSection />
      <TreeViewSection />
      <CarouselSection />
      <NotificationCenterSection />
      <SettingsPageSection />
      <AppShellSection />
      <ConsentBannerSection />
      <OnboardingSection />
      <DescriptionListSection />
      <PageHeaderSection />
      <AmountSection />
      <TimelineSection />
      <CopyButtonSection />
    </>
  );
}

function DescriptionListSection() {
  return (
    <Section id="mol-description-list" title="DescriptionList · pares etiqueta/valor en fichas de detalle">
      <div
        style={{ display: 'grid', gap: 'var(--space-5)', gridTemplateColumns: 'repeat(auto-fit, minmax(16rem, 1fr))' }}
      >
        <DescriptionList
          aria-label="Factura F2026-000022"
          dividers
          items={[
            { id: 'client', term: 'Cliente', description: 'Clínica Arce S.L.P.' },
            { id: 'number', term: 'Número', description: 'F2026-000022', numeric: true },
            { id: 'base', term: 'Base imponible', description: '1.000,00 €', numeric: true },
            { id: 'vat', term: 'IVA (21 %)', description: '210,00 €', numeric: true },
            { id: 'total', term: 'Total', description: '1.210,00 €', numeric: true },
            { id: 'notes', term: 'Notas' },
          ]}
        />
        <DescriptionList
          aria-label="Registro VERI*FACTU"
          layout="stacked"
          items={[
            { id: 'state', term: 'Estado', description: 'Aceptada' },
            { id: 'hash', term: 'Huella', description: 'A1B2C3D4E5F6', numeric: true },
            { id: 'prev', term: 'Huella anterior' },
          ]}
        />
      </div>
    </Section>
  );
}

function PageHeaderSection() {
  return (
    <Section id="mol-page-header" title="PageHeader · título, propósito y acciones de pantalla">
      <PageHeader
        eyebrow={<Text variant="caption">Ventas / Facturas</Text>}
        title="Facturas"
        description="Emite, envía y consulta las facturas de la empresa."
        actions={
          <>
            <Button variant="outline">Exportar</Button>
            <Button>Nueva factura</Button>
          </>
        }
      >
        <SegmentedControl
          label="Estado de las facturas"
          options={[
            { value: 'all', label: 'Todas' },
            { value: 'draft', label: 'Borradores' },
            { value: 'issued', label: 'Emitidas' },
          ]}
          defaultValue="all"
        />
      </PageHeader>
    </Section>
  );
}

function AmountSection() {
  return (
    <Section id="intl-amount" title="Amount · importes exactos con cifras tabulares">
      <DescriptionList
        aria-label="Totales de la factura"
        dividers
        items={[
          { id: 'base', term: 'Base imponible', description: <Amount value="1000.00" currency="EUR" locale="es-ES" /> },
          { id: 'vat', term: 'IVA (21 %)', description: <Amount value="210.00" currency="EUR" locale="es-ES" /> },
          { id: 'total', term: 'Total', description: <Amount value="1210.00" currency="EUR" locale="es-ES" /> },
          {
            id: 'rect',
            term: 'Rectificativa',
            description: <Amount value="-1210.00" currency="EUR" locale="es-ES" />,
          },
          {
            id: 'big',
            term: 'Importe exacto grande',
            description: <Amount value="12345678901234567.89" currency="EUR" locale="es-ES" />,
          },
        ]}
      />
    </Section>
  );
}

function TimelineSection() {
  return (
    <Section id="org-timeline" title="Timeline · historial de actividad y trazas de auditoría">
      <Timeline
        label="Historial de la factura"
        items={[
          {
            id: '1',
            title: 'Factura creada',
            description: 'Borrador F2026-000022',
            time: '24/12/2026 09:10',
            dateTime: '2026-12-24T09:10:00',
          },
          {
            id: '2',
            title: 'Factura emitida',
            description: 'Clínica Arce S.L.P. · 1.210,00 €',
            time: '24/12/2026 10:32',
            dateTime: '2026-12-24T10:32:00',
            tone: 'success',
          },
          {
            id: '3',
            title: 'Enviada a AEAT',
            description: 'Registro VERI*FACTU aceptado',
            time: '24/12/2026 10:33',
            dateTime: '2026-12-24T10:33:00',
            tone: 'info',
            state: 'current',
          },
          { id: '4', title: 'Cobro registrado', tone: 'neutral', state: 'pending' },
        ]}
      />
    </Section>
  );
}

function ChartSection() {
  const [kind, setKind] = useState<ChartKind>('bar');
  const series = kind === 'donut' ? [CHART_SERIES[0]] : CHART_SERIES;
  return (
    <Section id="org-chart" title="Chart · SVG propio con vista de tabla">
      <div className="sc-chart-controls">
        <SegmentedControl
          label="Tipo de gráfico"
          size="sm"
          value={kind}
          onValueChange={(v) => setKind(v as ChartKind)}
          options={[
            { value: 'bar', label: 'Barras' },
            { value: 'line', label: 'Línea' },
            { value: 'area', label: 'Área' },
            { value: 'donut', label: 'Donut' },
          ]}
        />
      </div>
      <Chart
        kind={kind}
        title="Rendimiento semanal de inferencia"
        summary="El rendimiento subió de 120 el lunes a 245 el viernes, siempre por encima de la referencia."
        series={series}
      />
    </Section>
  );
}

function DataGridSection() {
  return (
    <Section id="org-datagrid" title="DataGrid · virtualización, filtros y columnas fijadas">
      <DataGrid<DeviceRow>
        label="Flota de cámaras edge"
        columns={GRID_COLUMNS}
        rows={GRID_ROWS}
        getRowId={(r) => r.id}
        viewportHeight={320}
      />
    </Section>
  );
}

function FormSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('correo-invalido');
  const [saved, setSaved] = useState(false);

  const errors: FormErrorItem[] = [];
  if (!name.trim()) errors.push({ fieldId: 'sc-form-name', message: 'El nombre del proyecto es obligatorio.' });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    errors.push({ fieldId: 'sc-form-email', message: 'Introduce un correo electrónico válido.' });
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaved(true);
    return true;
  };

  return (
    <Section id="org-form" title="Form · validación y resumen de errores con foco">
      <div className="sc-form-wrap">
        <Form
          errors={errors}
          errorSummaryTitle="Revisa los siguientes campos"
          submitLabel="Crear proyecto"
          onSubmit={handleSubmit}
        >
          <div className="sc-form-grid">
            <Input
              id="sc-form-name"
              label="Nombre del proyecto"
              value={name}
              onChange={(e) => setName(e.target.value)}
              invalid={errors.some((err) => err.fieldId === 'sc-form-name')}
            />
            <Input
              id="sc-form-email"
              label="Correo del responsable"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              invalid={errors.some((err) => err.fieldId === 'sc-form-email')}
            />
          </div>
        </Form>
        {saved && (
          <Text variant="caption" tone="success" role="status">
            Proyecto validado correctamente.
          </Text>
        )}
      </div>
    </Section>
  );
}

function TreeViewSection() {
  const [selected, setSelected] = useState('button');
  return (
    <Section id="org-treeview" title="TreeView · navegación jerárquica por teclado">
      <div className="sc-tree-wrap">
        <TreeView
          label="Archivos del repositorio"
          nodes={TREE_NODES}
          defaultExpandedIds={['components', 'atoms']}
          selectedId={selected}
          onSelect={(id) => setSelected(id)}
        />
        <Text variant="caption" tone="secondary">
          Seleccionado: {selected}
        </Text>
      </div>
    </Section>
  );
}

function CarouselSection() {
  return (
    <Section id="org-carousel" title="Carousel">
      <Carousel label="Destacados de Maestro" slides={CAROUSEL_SLIDES} />
    </Section>
  );
}

function NotificationCenterSection() {
  const [items, setItems] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  return (
    <Section id="org-notifications" title="NotificationCenter">
      <NotificationCenter
        title="Notificaciones"
        items={items}
        onMarkRead={(id) => setItems((prev) => prev.map((it) => (it.id === id ? { ...it, read: true } : it)))}
        onMarkAllRead={() => setItems((prev) => prev.map((it) => ({ ...it, read: true })))}
      />
    </Section>
  );
}

function SettingsPageSection() {
  return (
    <Section id="org-settings" title="SettingsPage">
      <SettingsPage
        title="Ajustes del espacio"
        savedMessage="Guardado"
        basics={[
          {
            id: 'telemetry',
            label: 'Diagnóstico anónimo',
            description: 'Comparte trazas de fallo para detectar regresiones.',
            control: <Switch aria-label="Diagnóstico anónimo" defaultChecked />,
          },
          {
            id: 'alerts',
            label: 'Alertas por correo',
            description: 'Avisa al equipo cuando un pipeline cae.',
            control: <Switch aria-label="Alertas por correo" defaultChecked />,
          },
        ]}
        advanced={[
          {
            id: 'strict-csp',
            label: 'Cabeceras CSP estrictas',
            description: 'Exige ejecución de scripts solo con nonce.',
            control: <Switch aria-label="Cabeceras CSP estrictas" />,
          },
        ]}
        dangerZone={
          <div className="sc-settings-danger">
            <Text variant="body-sm">Elimina este espacio y todo el historial de telemetría.</Text>
            <Button tone="danger" variant="outline" size="sm">
              Eliminar espacio
            </Button>
          </div>
        }
      />
    </Section>
  );
}

function AppShellSection() {
  return (
    <Section id="org-appshell" title="AppShell">
      <div className="sc-appshell-frame">
        <AppShell
          header={<Text variant="label">Consola Maestro</Text>}
          sidebarLabel="Navegación de consola"
          sidebar={
            <ul className="sc-appshell-nav">
              <li>Resumen</li>
              <li>Pipelines</li>
              <li>Ajustes</li>
            </ul>
          }
        >
          <Text variant="body-sm">Área principal de trabajo dentro de AppShell.</Text>
        </AppShell>
      </div>
    </Section>
  );
}

function ConsentBannerSection() {
  return (
    <Section id="org-consent" title="ConsentBanner">
      <ConsentBanner
        storageKey={null}
        title="Preferencias de cookies"
        description="Elige qué categorías opcionales permites. Aceptar y rechazar tienen la misma prominencia."
      />
    </Section>
  );
}

function OnboardingSection() {
  return (
    <Section id="org-onboarding" title="OnboardingChecklist">
      <OnboardingChecklist
        title="Puesta en marcha"
        storageKey={null}
        tasks={[
          { id: 't1', label: 'Crear cuenta de organización', done: true, durationLabel: 'Hecho' },
          { id: 't2', label: 'Conectar la primera cámara edge', durationLabel: '2 min' },
          { id: 't3', label: 'Configurar canal de alertas', durationLabel: '1 min' },
        ]}
      />
    </Section>
  );
}

function CopyButtonSection() {
  return (
    <Section id="atom-copy-button" title="CopyButton · copiar IBAN, número de factura o enlace">
      <DescriptionList
        aria-label="Datos para copiar"
        dividers
        items={[
          {
            id: 'iban',
            term: 'IBAN',
            numeric: true,
            description: (
              <>
                ES91 2100 0418 4502 0005 1332 <CopyButton value="ES91 2100 0418 4502 0005 1332" label="Copiar IBAN" />
              </>
            ),
          },
          {
            id: 'invoice',
            term: 'Número de factura',
            numeric: true,
            description: (
              <>
                F-2026-0042 <CopyButton value="F-2026-0042" label="Copiar número de factura" />
              </>
            ),
          },
          {
            id: 'link',
            term: 'Enlace de pago',
            description: (
              <>
                https://pay.example/F-2026-0042{' '}
                <CopyButton value={() => 'https://pay.example/F-2026-0042'} label="Copiar enlace de pago" />
              </>
            ),
          },
        ]}
      />
    </Section>
  );
}
