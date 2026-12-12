import { useState } from 'react';
import { AnimatedNumber, Avatar, AvatarGroup, Badge, Button, TextReveal, TextSwap } from '../components/01-atoms';
import { View, ViewStack } from '../components/02-molecules';
import { Row, Section } from './parts';

const STATES = ['Procesando transacción…', 'Transacción completada', 'Recibo enviado'];

/** Transitions borrowed as ideas from transitions.dev, rebuilt on Maestro tokens (t238u). */
export function Transitions() {
  const [n, setN] = useState(6578);
  const [s, setS] = useState(0);
  const [count, setCount] = useState(1);
  const [reveal, setReveal] = useState(0);
  const [page, setPage] = useState<{ id: string; dir: 'forward' | 'back' }>({ id: 'list', dir: 'forward' });
  return (
    <Section id="transitions" title="Transitions">
      <Row label="AnimatedNumber">
        <span className="sc-trans-number"><AnimatedNumber value={n} locale="es-ES" format={{ style: 'currency', currency: 'EUR' }} /></span>
        <Button variant="outline" size="sm" onClick={() => setN((v) => v + 1234)}>Sumar</Button>
        <Button variant="outline" size="sm" onClick={() => setN((v) => Math.max(0, v - 987))}>Restar</Button>
      </Row>
      <Row label="TextSwap">
        <TextSwap value={STATES[s]} live />
        <Button variant="outline" size="sm" onClick={() => setS((v) => (v + 1) % STATES.length)}>Siguiente estado</Button>
      </Row>
      <Row label="Badge pop">
        <Badge key={count} pop tone="danger" variant="solid">{count}</Badge>
        <Button variant="outline" size="sm" onClick={() => setCount((v) => v + 1)}>Nueva notificación</Button>
      </Row>
      <Row label="TextReveal">
        <TextReveal key={reveal} lines={['Pull request abierta', 'Revisión pedida a 3 personas']} />
        <Button variant="outline" size="sm" onClick={() => setReveal((v) => v + 1)}>Repetir</Button>
      </Row>
      <Row label="AvatarGroup">
        <AvatarGroup label="Revisores">
          {['Jane Cooper', 'Ana Ruiz', 'Luis Pardo', 'Marta Gil', 'Iago Vila'].map((name) => <Avatar key={name} name={name} tabIndex={0} />)}
        </AvatarGroup>
      </Row>
      <Row label="ViewStack">
        <ViewStack className="sc-trans-pages" active={page.id} direction={page.dir}>
          <View id="list" aria-label="Lista">
            <p>Facturas pendientes: 12</p>
            <Button size="sm" onClick={() => setPage({ id: 'detail', dir: 'forward' })}>Ver detalle</Button>
          </View>
          <View id="detail" aria-label="Detalle">
            <p>Factura F-2026-118 · 1.240 €</p>
            <Button variant="outline" size="sm" onClick={() => setPage({ id: 'list', dir: 'back' })}>Volver</Button>
          </View>
        </ViewStack>
      </Row>
    </Section>
  );
}
