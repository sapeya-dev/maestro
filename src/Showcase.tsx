import { useEffect, useState } from 'react';
import {
  Avatar, Badge, Button, Checkbox, Chip, Divider, FieldMessage, Icon, IconButton, Input, Kbd, Label,
  Link, Progress, Radio, Select, Skeleton, Slider, Spinner, StatusDot, Surface, Switch, Text, Textarea, Tooltip,
} from './components/01-atoms';
import * as normalize from './utils/normalize';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Surface as="section" style={{ display: 'grid', gap: 'var(--space-4)' }}>
      <Text variant="heading">{title}</Text>
      {children}
    </Surface>
  );
}

const row = { display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', alignItems: 'center' } as const;

export function Showcase() {
  const [theme, setTheme] = useState<'system' | 'light' | 'dark'>('system');
  const [hue, setHue] = useState(282);
  const [radius, setRadius] = useState(1);
  const [slow, setSlow] = useState(false);
  const [fast, setFast] = useState(false);
  const [filter, setFilter] = useState(true);
  const [tags, setTags] = useState(['React', 'Rust']);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'system') root.removeAttribute('data-theme');
    else root.dataset.theme = theme;
    root.style.setProperty('--hue-accent', String(hue));
    root.style.setProperty('--hue-accent-end', String(hue - 60));
    root.style.setProperty('--radius-scale', String(radius));
  }, [theme, hue, radius]);

  const simulate = (ms: number, set: (v: boolean) => void) => {
    set(true);
    window.setTimeout(() => set(false), ms);
  };

  return (
    <main style={{ display: 'grid', gap: 'var(--space-5)', maxInlineSize: '56rem', margin: '0 auto', padding: 'var(--space-6) var(--space-4)' }}>
      <Text variant="display" gradient>Maestro · atoms</Text>

      <Section title="Diales del tema">
        <div style={{ display: 'grid', gap: 'var(--space-5)', gridTemplateColumns: 'repeat(auto-fit, minmax(14rem, 1fr))', paddingBlockStart: 'var(--space-5)' }}>
          <div><Label>Tono de acento</Label><Slider aria-label="Tono" min={0} max={360} value={hue} onValueChange={setHue} format={(v) => `${v}°`} /></div>
          <div><Label>Redondeo</Label><Slider aria-label="Redondeo" min={0} max={3} step={0.25} value={radius} onValueChange={setRadius} format={(v) => `×${v}`} /></div>
          <div style={row}>
            {(['system', 'light', 'dark'] as const).map((t) => (
              <Chip key={t} selected={theme === t} onToggle={() => setTheme(t)}>{t}</Chip>
            ))}
          </div>
        </div>
      </Section>

      <Section title="Button">
        <div style={row}>
          <Button>Guardar cambios</Button>
          <Button variant="secondary">Cancelar</Button>
          <Button variant="tinted" iconStart="plus">Añadir</Button>
          <Button variant="plain" iconEnd="arrow-right">Siguiente</Button>
          <Button variant="destructive" iconStart="close">Eliminar 3 archivos</Button>
          <Button variant="glass">Glass</Button>
          <Button disabled>Deshabilitado</Button>
        </div>
        <div style={row}>
          <Button size="sm">Pequeño</Button><Button>Medio</Button><Button size="lg">Grande</Button>
          <Button loading={fast} onClick={() => simulate(150, setFast)}>Carga rápida (sin spinner)</Button>
          <Button loading={slow} onClick={() => simulate(2000, setSlow)}>Carga lenta</Button>
          <IconButton icon="copy" label="Copiar enlace" />
          <IconButton icon="search" label="Buscar" variant="secondary" size="lg" />
        </div>
      </Section>

      <Section title="Campos">
        <div style={{ display: 'grid', gap: 'var(--space-4)', gridTemplateColumns: 'repeat(auto-fit, minmax(16rem, 1fr))' }}>
          <div><Label requirement="required" htmlFor="tel">Teléfono</Label><Input id="tel" type="tel" iconStart="search" placeholder="613.555 0199" normalize={normalize.phone} /><FieldMessage>Acepta cualquier formato; se limpia al salir.</FieldMessage></div>
          <div><Label htmlFor="mail">Correo</Label><Input id="mail" type="email" invalid defaultValue="ana@" /><FieldMessage tone="danger">Falta el dominio, por ejemplo ana@correo.es</FieldMessage></div>
          <div><Label requirement="optional" htmlFor="sel">País</Label><Select id="sel"><option>España</option><option>Polonia</option></Select></div>
          <div><Label htmlFor="msg">Mensaje</Label><Textarea id="msg" placeholder="Escribe aquí" /></div>
        </div>
        <div style={row}>
          <Checkbox label="Acepto" defaultChecked /><Checkbox label="Algunos" indeterminate /><Checkbox label="Off" />
          <Radio name="r" label="Mensual" defaultChecked /><Radio name="r" label="Anual" />
          <Switch label="Notificaciones" defaultChecked /><Switch label="Off" />
        </div>
      </Section>

      <Section title="Indicadores">
        <div style={row}>
          <Badge>Neutral</Badge><Badge tone="accent" emphasis="solid">Nuevo</Badge><Badge tone="success">Activo</Badge>
          <Badge tone="warning">Pendiente</Badge><Badge tone="danger" emphasis="solid">3</Badge>
          <Chip selected={filter} onToggle={() => setFilter(!filter)} iconStart="check">Filtro</Chip>
          {tags.map((t) => <Chip key={t} tone="neutral" removeLabel={`Quitar ${t}`} onRemove={() => setTags(tags.filter((x) => x !== t))}>{t}</Chip>)}
          <StatusDot label="En línea" tone="success" pulse /><StatusDot label="Error" tone="danger" />
          <Avatar name="Ada Lovelace" ring /><Avatar name="Linus Torvalds" size="lg" /><Spinner immediate />
        </div>
        <Progress label="Configura tu cuenta" value={3} max={5} unit="steps" />
        <Progress label="Subiendo" value={64} />
        <Progress label="Procesando" />
        <div aria-busy="true" style={{ display: 'grid', gap: 'var(--space-3)' }}><Skeleton lines={3} /><Skeleton shape="block" /></div>
      </Section>

      <Section title="Texto y enlaces">
        <Text variant="overline">Overline</Text>
        <Text variant="title">Título de sección</Text>
        <Text>Texto de párrafo con un <Link href="#">enlace</Link> y otro <Link href="https://example.com" external>externo</Link>. Atajo: <Kbd>⌘</Kbd> <Kbd>K</Kbd></Text>
        <Divider>o continúa con</Divider>
        <div style={row}>
          <Tooltip content="Más información"><Button variant="secondary" iconStart="info">Pasa el cursor</Button></Tooltip>
          <Tooltip content="Segundo vecino: sin espera"><Button variant="secondary">Y ahora aquí</Button></Tooltip>
          <Icon name="warning" label="Aviso" />
        </div>
      </Section>
    </main>
  );
}
