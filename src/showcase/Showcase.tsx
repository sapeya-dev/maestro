import { useEffect, useRef, useState } from 'react';
import {
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  Checkbox,
  Chip,
  Divider,
  FieldMessage,
  Icon,
  IconButton,
  Input,
  Kbd,
  NumberInput,
  PasswordInput,
  Label,
  Link,
  Progress,
  Radio,
  RadioGroup,
  RangeSlider,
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
import type { Density, Motion, Size, Status, Tone } from '../styles/types';
import { Molecules } from './Molecules';
import { AppDemo, Organisms } from './Organisms';
import { Row, Section } from './parts';
import { Transitions } from './Transitions';
import './showcase.css';

const tones: Tone[] = ['neutral', 'accent', 'success', 'warning', 'danger', 'info'];
const sizes: Size[] = ['sm', 'md', 'lg'];
const variants = ['solid', 'soft', 'outline', 'ghost'] as const;

type Theme = 'light' | 'dark';

function useRootAttrs(theme: Theme, rtl: boolean, density: Density, reduced: boolean, motion: Motion) {
  useEffect(() => {
    const r = document.documentElement;
    r.dataset.theme = theme;
    r.dir = rtl ? 'rtl' : 'ltr';
    r.dataset.density = density;
    r.dataset.reducedMotion = String(reduced);
    r.dataset.motion = motion;
  }, [theme, rtl, density, reduced, motion]);
}

/** Initial state from the URL so screenshots can open any combination (?theme=dark&dir=rtl…). */
const q = typeof window === 'undefined' ? new URLSearchParams() : new URLSearchParams(window.location.search);

export function Showcase() {
  const [theme, setTheme] = useState<Theme>((q.get('theme') as Theme) ?? 'light');
  const [rtl, setRtl] = useState(q.get('dir') === 'rtl');
  const [density, setDensity] = useState<Density>((q.get('density') as Density) ?? 'comfortable');
  const [reduced, setReduced] = useState(q.get('reduced') === 'true');
  const [motion, setMotion] = useState<Motion>((q.get('motion') as Motion) ?? 'subtle');
  useRootAttrs(theme, rtl, density, reduced, motion);
  const barRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = barRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const sync = () => {
      document.documentElement.style.setProperty(
        '--sc-bar-height',
        `${Math.ceil(el.getBoundingClientRect().height)}px`,
      );
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (q.get('page') === 'demo') return <AppDemo theme={theme} setTheme={setTheme} />;
  return (
    <div className="sc">
      <header ref={barRef} className="sc-bar">
        <Text variant="heading" as="h1">
          Maestro · átomos, moléculas y organismos
        </Text>
        <div className="sc-controls">
          <Switch
            label="Oscuro"
            checked={theme === 'dark'}
            onCheckedChange={(v) => setTheme(v ? 'dark' : 'light')}
            size="sm"
          />
          <Switch label="RTL" checked={rtl} onCheckedChange={setRtl} size="sm" />
          <Switch label="Movimiento reducido" checked={reduced} onCheckedChange={setReduced} size="sm" />
          <Select
            label="Densidad"
            size="sm"
            value={density}
            onValueChange={(v) => setDensity(v as Density)}
            options={[
              { value: 'compact', label: 'Compacta' },
              { value: 'comfortable', label: 'Cómoda' },
              { value: 'spacious', label: 'Amplia' },
            ]}
          />
          <Select
            label="Nivel de movimiento"
            size="sm"
            value={motion}
            onValueChange={(v) => setMotion(v as Motion)}
            options={[
              { value: 'none', label: 'Ninguno' },
              { value: 'subtle', label: 'Sutil' },
              { value: 'expressive', label: 'Expresivo' },
            ]}
          />
        </div>
      </header>
      <main className="sc-main">
        <Buttons />
        <IconButtons />
        <Fields />
        <SelectSection />
        <Choices />
        <SliderSection />
        <BadgesChips />
        <People />
        <Feedback />
        <Typography />
        <Surfaces />
        <Molecules />
        <Transitions />
        <Organisms theme={theme} setTheme={setTheme} />
      </main>
    </div>
  );
}

function Buttons() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const run = (ok: boolean) => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStatus(ok ? 'success' : 'error');
    }, 1200);
  };
  const [deleted, setDeleted] = useState(0);
  return (
    <Section id="button" title="Button">
      {variants.map((v) => (
        <Row key={v} label={v}>
          {tones.map((t) => (
            <Button key={t} variant={v} tone={t}>
              {t}
            </Button>
          ))}
        </Row>
      ))}
      <Row label="sizes · shapes">
        {sizes.map((s) => (
          <Button key={s} size={s} iconStart="plus">
            Crear
          </Button>
        ))}
        <Button shape="rounded" variant="soft">
          Rounded
        </Button>
        <Button shape="square" variant="outline">
          Square
        </Button>
        <Button iconEnd="arrow-right" variant="ghost">
          Continuar
        </Button>
      </Row>
      <Row label="states">
        <Button disabled>Disabled</Button>
        <Button loading>Guardando</Button>
        <Button pressed variant="soft">
          Pressed
        </Button>
        <Button asChild variant="outline">
          <a href="#button">asChild link</a>
        </Button>
      </Row>
      <Row label="async → morph">
        <Button
          loading={loading}
          status={status}
          onStatusEnd={() => setStatus('idle')}
          onClick={() => run(true)}
          iconStart="send"
        >
          Enviar
        </Button>
        <Button
          loading={loading}
          status={status}
          onStatusEnd={() => setStatus('idle')}
          onClick={() => run(false)}
          variant="outline"
          tone="danger"
        >
          Forzar error
        </Button>
      </Row>
      <Row label="important action (E4)">
        <Button
          tone="danger"
          importantAction
          iconStart="trash"
          onConfirm={() => setDeleted((n) => n + 1)}
          onHoldFallback={() => window.confirm('¿Eliminar?') && setDeleted((n) => n + 1)}
        >
          Mantén para eliminar
        </Button>
        <Text variant="caption" tabular>
          Eliminados: {deleted}
        </Text>
      </Row>
    </Section>
  );
}

function IconButtons() {
  const [fav, setFav] = useState(false);
  const [visible, setVisible] = useState(false);
  return (
    <Section id="iconbutton" title="IconButton">
      {variants.map((v) => (
        <Row key={v} label={v}>
          {sizes.map((s) => (
            <IconButton key={s} variant={v} size={s} icon="settings" label="Ajustes" />
          ))}
          <IconButton variant={v} tone="danger" icon="trash" label="Eliminar" />
          <IconButton variant={v} icon="play" label="Reproducir" />
        </Row>
      ))}
      <Row label="toggle morph">
        <IconButton
          variant="soft"
          icon="heart"
          iconPressed="check"
          label="Favorito"
          pressed={fav}
          onClick={() => setFav((x) => !x)}
        />
        <IconButton
          variant="ghost"
          icon="eye"
          iconPressed="eye-off"
          label={visible ? 'Ocultar' : 'Mostrar'}
          pressed={visible}
          onClick={() => setVisible((x) => !x)}
        />
        <IconButton icon="copy" label="Copiar" disabled />
        <IconButton icon="copy" label="Copiado" status="success" />
      </Row>
    </Section>
  );
}

function Fields() {
  const [email, setEmail] = useState('ana@');
  const bad = !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  return (
    <Section id="input" title="Input · Textarea · Label · FieldMessage">
      <div className="sc-grid">
        <Input label="Nombre" defaultValue="" iconStart="user" />
        <div>
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            invalid={bad}
            valid={!bad}
            iconStart="mail"
            aria-describedby="email-msg"
          />
          <FieldMessage id="email-msg" tone={bad ? 'danger' : 'success'}>
            {bad ? 'Falta el dominio. Escribe nombre@dominio.com' : 'Email válido'}
          </FieldMessage>
        </div>
        <Input label="Buscar" iconStart="search" shape="pill" size="sm" />
        <PasswordInput
          label="Contraseña"
          iconStart="lock"
          showStrength
          rules={[
            { id: 'len', label: 'Al menos 8 caracteres', test: (v) => v.length >= 8 },
            { id: 'num', label: 'Un número', test: (v) => /\d/.test(v) },
          ]}
        />
        <Input label="Desactivado" disabled defaultValue="No editable" />
        <Input label="Tweet" maxLength={40} showCount defaultValue="Hola" />
        <NumberInput label="Importe" variant="currency" currency="EUR" defaultValue={1250.5} step={10} />
        <Textarea label="Descripción" defaultValue="Crece con el contenido…" showCount maxLength={200} />
        <Textarea label="Notas con error" invalid aria-describedby="notes-msg" />
        <Textarea
          label="Crece de 2 a 5 líneas"
          minRows={2}
          maxRows={5}
          defaultValue={'Línea 1\nLínea 2\nLínea 3\nLínea 4\nLínea 5\nLínea 6: a partir de aquí hace scroll'}
        />
        <div className="sc-fill-pane">
          <Textarea label="Rellena el panel (fill)" fill defaultValue="Ocupa el ancho y el alto del contenedor." />
        </div>
        <div className="sc-stack">
          <Label requirement="required" htmlFor="sc-native">
            Etiqueta obligatoria
          </Label>
          <input id="sc-native" className="sc-native" />
          <Label requirement="optional">Etiqueta opcional</Label>
          <FieldMessage id="notes-msg" tone="danger">
            Escribe al menos 10 caracteres.
          </FieldMessage>
          <FieldMessage id="hint" tone="info">
            Usaremos esto para tu factura.
          </FieldMessage>
        </div>
      </div>
    </Section>
  );
}

const countries = [
  { value: 'es', label: 'España' },
  { value: 'pt', label: 'Portugal' },
  { value: 'fr', label: 'Francia' },
  { value: 'de', label: 'Alemania', disabled: true },
  { value: 'it', label: 'Italia' },
  { value: 'mx', label: 'México' },
];
const longList = [
  'Alemania',
  'Argentina',
  'Bolivia',
  'Brasil',
  'Canadá',
  'Chile',
  'Colombia',
  'Costa Rica',
  'Cuba',
  'Ecuador',
  'España',
  'Estados Unidos',
  'Francia',
  'Guatemala',
  'Honduras',
  'Italia',
  'México',
  'Panamá',
  'Paraguay',
  'Perú',
  'Portugal',
  'República Dominicana',
  'Uruguay',
  'Venezuela',
].map((label) => ({ value: label.toLowerCase().replace(/\s+/g, '-'), label }));
function SelectSection() {
  return (
    <Section id="select" title="Select">
      <div className="sc-grid">
        <Select label="País" options={countries} defaultValue="es" />
        <Select label="País (vacío)" options={countries} />
        <Select
          label="Prioridad"
          iconStart="star"
          options={[
            { value: 'h', label: 'Alta', icon: 'warning' },
            { value: 'm', label: 'Media', icon: 'minus' },
            { value: 'l', label: 'Baja', icon: 'check' },
          ]}
        />
        <Select label="Con error" invalid options={countries} />
        <Select label="Desactivado" disabled options={countries} defaultValue="pt" />
        <Select label="Pill · sm" shape="pill" size="sm" options={countries} />
        <Select label="País (con buscador)" searchable options={longList} defaultValue="méxico" />
        <Select label="Nativo del sistema (opt-in)" native options={countries} defaultValue="pt" />
        <Select label="Nativo solo en táctil" native="touch" options={countries} />
        <Text variant="caption" tone="secondary" className="sc-note">
          El Select propio es el estándar en todas partes, táctil incluido. El selector del sistema solo con la prop
          native (true o 'touch').
        </Text>
      </div>
    </Section>
  );
}

function Choices() {
  return (
    <Section id="choices" title="Checkbox · Radio · Switch">
      <div className="sc-grid">
        <div className="sc-stack">
          <Checkbox label="Acepto las condiciones" defaultChecked />
          <Checkbox label="Sin marcar" />
          <Checkbox label="Indeterminado" indeterminate />
          <Checkbox label="Rechazar (marca x)" mark="x" tone="danger" defaultChecked />
          <Checkbox label="Con error" invalid />
          <Checkbox label="Desactivado" disabled defaultChecked />
          <div className="sc-inline">
            {sizes.map((s) => (
              <Checkbox key={s} size={s} label={s} defaultChecked />
            ))}
          </div>
        </div>
        <RadioGroup legend="Plan" defaultValue="pro">
          <Radio value="free" label="Gratis" />
          <Radio value="pro" label="Pro" />
          <Radio value="team" label="Equipo" />
          <Radio value="ent" label="Enterprise (no disponible)" disabled />
        </RadioGroup>
        <RadioGroup legend="Horizontal · success" orientation="horizontal" tone="success" defaultValue="a">
          <Radio value="a" label="A" />
          <Radio value="b" label="B" />
          <Radio value="c" label="C" />
        </RadioGroup>
        <div className="sc-stack">
          <Switch label="Notificaciones" defaultChecked />
          <Switch label="Wifi" />
          <Switch label="Sin iconos" icons={false} defaultChecked />
          <Switch label="Success" tone="success" defaultChecked />
          <Switch label="Desactivado" disabled />
          <div className="sc-inline">
            {sizes.map((s) => (
              <Switch key={s} size={s} label={s} defaultChecked />
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}

function SliderSection() {
  return (
    <Section id="slider" title="Slider · RangeSlider">
      <div className="sc-grid">
        <Slider label="Volumen" defaultValue={40} format={(v) => `${v} %`} />
        <Slider
          label="Precio"
          defaultValue={250}
          min={0}
          max={1000}
          step={50}
          format={(v) => `${v} €`}
          tone="success"
          size="lg"
        />
        <Slider label="Desactivado" defaultValue={60} disabled size="sm" />
        <RangeSlider label="Rango de precio" min={0} max={1000} step={10} minGap={50} defaultValue={[200, 750]} />
      </div>
    </Section>
  );
}

function BadgesChips() {
  return (
    <Section id="badge" title="Badge · Chip">
      {(['soft', 'solid', 'outline'] as const).map((v) => (
        <Row key={v} label={v}>
          {tones.map((t) => (
            <Badge
              key={t}
              variant={v}
              tone={t}
              icon={t === 'danger' ? 'warning' : t === 'success' ? 'check' : undefined}
            >
              {t}
            </Badge>
          ))}
          <Badge variant={v} icon="bell" label="3 avisos" />
        </Row>
      ))}
      <Row label="sizes">
        {sizes.map((s) => (
          <Badge key={s} size={s} tone="accent">
            {s}
          </Badge>
        ))}
      </Row>
      <Row label="icon + text">
        {sizes.map((s) => (
          <Badge key={s} size={s} tone="success" icon="check">
            Pagada
          </Badge>
        ))}
        {sizes.map((s) => (
          <Badge key={`o${s}`} size={s} variant="outline" tone="warning" icon="clock">
            Pendiente
          </Badge>
        ))}
        {sizes.map((s) => (
          <Badge key={`i${s}`} size={s} variant="solid" tone="danger" icon="warning" label="Vencida" />
        ))}
      </Row>
      <Row label="chips">
        <Chip defaultSelected icon="star">
          Favoritos
        </Chip>
        <Chip>Pendientes</Chip>
        <Chip tone="success">Pagadas</Chip>
        <Chip disabled>Archivadas</Chip>
        <Chip onRemove={() => {}} icon="user">
          Ana
        </Chip>
        <Chip onRemove={() => {}} tone="info">
          Diseño
        </Chip>
      </Row>
    </Section>
  );
}

function People() {
  return (
    <Section id="avatar" title="Avatar · StatusDot · Tooltip · Kbd">
      <Row label="avatar">
        {sizes.map((s) => (
          <Avatar key={s} size={s} name="Ada Lovelace" status="online" />
        ))}
        <Avatar name="Grace Hopper" status="away" />
        <Avatar name="Alan Turing" status="busy" shape="rounded" />
        <Avatar name="Linus" status="offline" />
        <Avatar name="" />
      </Row>
      <Row label="grupo">
        <AvatarGroup label="Revisores" max={3}>
          {['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Linus Torvalds', 'Margaret Hamilton'].map((name) => (
            <Avatar key={name} name={name} />
          ))}
        </AvatarGroup>
      </Row>
      <Row label="status">
        <StatusDot status="active" label="Activo" pulse />
        <StatusDot status="pending" label="Pendiente" />
        <StatusDot status="warning" label="Degradado" />
        <StatusDot status="error" label="Caído" pulse />
        <StatusDot status="paused" label="Pausado" />
        <StatusDot status="offline" label="Desconectado" size="sm" />
      </Row>
      <Row label="tooltip · kbd">
        <Tooltip content="Guardar cambios">
          <Button variant="outline" iconStart="check">
            Hover / focus
          </Button>
        </Tooltip>
        <Tooltip content="Abre la paleta de comandos" placement="bottom">
          <Button variant="ghost">
            Buscar <Kbd keys={['mod', 'k']} size="sm" />
          </Button>
        </Tooltip>
        <Kbd keys={['mod', 'shift', 'p']} />
        <Kbd keys={['esc']} />
      </Row>
    </Section>
  );
}

function Feedback() {
  const [p, setP] = useState(35);
  return (
    <Section id="progress" title="Spinner · Progress · Skeleton">
      <Row label="spinner">
        {sizes.map((s) => (
          <Spinner key={s} size={s} immediate label="Cargando" />
        ))}
        <Spinner tone="accent" immediate label="Cargando" />
        <Spinner status="success" immediate label="Cargando" />
        <Spinner status="error" immediate label="Cargando" />
      </Row>
      <div className="sc-grid">
        <Progress label="Subiendo factura.pdf" value={p} estimate="Quedan unos 20 s" />
        <Progress label="Pasos" value={3} max={5} format="steps" size="lg" tone="accent" />
        <Progress label="Completado" value={100} />
        <Progress label="Procesando" />
      </div>
      <Row>
        <Button size="sm" variant="soft" onClick={() => setP((x) => Math.min(100, x + 15))}>
          +15 %
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setP((x) => x - 15)}>
          −15 % (monótono)
        </Button>
      </Row>
      <div className="sc-grid" aria-busy="true">
        <div className="sc-skel">
          <Skeleton shape="circle" />
          <Skeleton lines={3} />
        </div>
        <Skeleton shape="rect" />
      </div>
    </Section>
  );
}

function Typography() {
  return (
    <Section id="text" title="Text · Link · Icon · Divider">
      <Text variant="display">Display 1.234,56 €</Text>
      <Text variant="title">Title — facturación</Text>
      <Text variant="heading">Heading</Text>
      <Text>
        Cuerpo con un <Link href="#text">enlace interno</Link>, otro{' '}
        <Link href="https://morsetechnologies.es" external>
          externo
        </Link>{' '}
        y código <Text variant="code">pnpm test</Text>. Las cifras{' '}
        <Text as="span" tabular weight="semibold">
          1.111
        </Text>{' '}
        no bailan.
      </Text>
      <Text variant="body-sm" tone="secondary">
        Texto secundario pequeño.
      </Text>
      <Text variant="caption" tone="danger">
        Caption en tono danger
      </Text>
      <Divider label="o" />
      <Row label="icons">
        {(
          [
            'check',
            'x',
            'plus',
            'search',
            'bell',
            'heart',
            'settings',
            'trash',
            'arrow-right',
            'play',
            'send',
            'tilde',
          ] as const
        ).map((n) => (
          <Icon key={n} name={n} />
        ))}
        {sizes.map((s) => (
          <Icon key={s} name="star" size={s} tone="warning" label={`Estrella ${s}`} />
        ))}
      </Row>
      <div className="sc-inline sc-vert">
        <Text>Izquierda</Text>
        <Divider orientation="vertical" />
        <Text>Derecha</Text>
      </div>
    </Section>
  );
}

function Surfaces() {
  return (
    <Section id="surface" title="Surface (E2 · E7 · E11)">
      <Text variant="body-sm" tone="secondary">
        Radio anidado (E7): sin borde = max(exterior − padding, --radius-min); con borde = max(exterior − padding −
        borde, --radius-min). El término del borde es el ancho real (<code>--border-w</code>: 0px por defecto, solo se
        fija donde hay borde); el mínimo evita esquinas cuadradas.
      </Text>
      <div className="sc-grid">
        {(['solid', 'raised', 'outline', 'inset'] as const).map((v) => (
          <Surface key={v} variant={v}>
            <div className="sc-stack">
              <Text variant="label">{v}</Text>
              <Surface variant="inset" padding="sm">
                <Text variant="caption">
                  {v === 'outline'
                    ? 'Radio anidado = exterior − padding − borde'
                    : 'Radio anidado = exterior − padding'}
                </Text>
              </Surface>
            </div>
          </Surface>
        ))}
        <Surface as="section" aria-label="Zona peligrosa" danger="full" dangerTitle="Zona peligrosa">
          <Text variant="body-sm">Eliminar el proyecto borra todas las facturas. No se puede deshacer.</Text>
          <div className="sc-inline">
            <Button tone="danger" importantAction iconStart="trash" size="sm" onConfirm={() => {}}>
              Mantén para eliminar
            </Button>
          </div>
        </Surface>
        <Surface danger="band" dangerTitle="Acción irreversible">
          <Text variant="body-sm">Variante banda para ajustes densos.</Text>
        </Surface>
        <Surface
          variant="raised"
          notchBadge={<Badge variant="solid" tone="success" icon="check" label="Plan activo" />}
        >
          <div className="sc-stack">
            <Text variant="label">Plan Pro</Text>
            <Text variant="caption" tone="secondary">
              Borde con muesca para el badge (border-shape / máscara).
            </Text>
          </div>
        </Surface>
        <Surface tone="info">
          <Text variant="body-sm">Surface con tono info.</Text>
        </Surface>
      </div>
    </Section>
  );
}
