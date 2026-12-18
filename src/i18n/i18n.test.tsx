import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PasswordInput } from '../components/01-atoms/01.30-PasswordInput/PasswordInput';
import { BulkBar } from '../components/02-molecules/02.29-BulkBar/BulkBar';
import { EmptyState } from '../components/03-organisms/03.04-EmptyState/EmptyState';
import { formatMessage } from './format';
import { LocaleProvider, useLocale } from './index';

function Readout() {
  const { locale, t } = useLocale();
  return <p data-testid="readout">{`${locale}:${t('common.close')}`}</p>;
}

function collectComponentFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      results.push(...collectComponentFiles(full));
    } else if (entry.endsWith('.tsx') && !entry.endsWith('.test.tsx')) {
      results.push(full);
    }
  }
  return results;
}

describe('i18n (LocaleProvider & message catalogs)', () => {
  it('defaults to English when no provider is mounted', () => {
    render(<Readout />);
    expect(screen.getByTestId('readout')).toHaveTextContent('en:Close');
  });

  it('resolves shipped Spanish catalog for es and es-ES', () => {
    const { rerender } = render(
      <LocaleProvider locale="es">
        <Readout />
        <BulkBar count={2} actions={[]} onClear={() => {}} />
      </LocaleProvider>,
    );
    expect(screen.getByTestId('readout')).toHaveTextContent('es:Cerrar');
    expect(screen.getByText('2 seleccionados')).toBeInTheDocument();

    rerender(
      <LocaleProvider locale="es-ES">
        <Readout />
        <BulkBar count={1} actions={[]} onClear={() => {}} />
      </LocaleProvider>,
    );
    expect(screen.getByTestId('readout')).toHaveTextContent('es-ES:Cerrar');
    expect(screen.getByText('1 seleccionado')).toBeInTheDocument();
  });

  it('merges custom messages overrides on top of the resolved catalog', () => {
    render(
      <LocaleProvider locale="en" messages={{ 'common.close': 'Dismiss panel' }}>
        <Readout />
      </LocaleProvider>,
    );
    expect(screen.getByTestId('readout')).toHaveTextContent('en:Dismiss panel');
  });

  it('allows per-component label props to override the catalog', () => {
    render(
      <LocaleProvider locale="es">
        <PasswordInput label="Clave" showLabel="Ver clave" />
        <EmptyState variant="no-results" title="Sin datos" onClear={() => {}} clearLabel="Restablecer" />
      </LocaleProvider>,
    );
    expect(screen.getByRole('button', { name: 'Ver clave' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Restablecer' })).toBeInTheDocument();
  });

  it('formats ICU-style plurals with Intl.PluralRules without concatenation', () => {
    const template = '{count, plural, =0 {No items} one {# item} other {# items}}';
    expect(formatMessage(template, { count: 0 }, 'en')).toBe('No items');
    expect(formatMessage(template, { count: 1 }, 'en')).toBe('1 item');
    expect(formatMessage(template, { count: 5 }, 'en')).toBe('5 items');
  });

  it('is SSR safe', () => {
    const html = renderToString(
      <LocaleProvider locale="es" dir="rtl">
        <Readout />
      </LocaleProvider>,
    );
    expect(html).toContain('dir="rtl"');
    expect(html).toContain('es:Cerrar');
  });

  it('has no hard-coded Spanish user-visible strings left in src/components', () => {
    const spanishPattern =
      /['"`][^'"`]*(?:Cerrar|Notificaciones|Paginación|Sin resultados|Mantén pulsado|Bloq Mayús|Quitar filtros|Seleccionar todas|Buscar comandos|Arrastrar para cerrar|No se pudo subir|Reenviar código|Migas de pan|Pasos intermedios)[^'"`]*['"`]/;
    const files = collectComponentFiles(join(process.cwd(), 'src/components'));
    const offenders: string[] = [];
    for (const file of files) {
      const lines = readFileSync(file, 'utf8').split('\n');
      for (let i = 0; i < lines.length; i += 1) {
        const trimmed = lines[i].trim();
        if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) continue;
        if (spanishPattern.test(trimmed)) {
          offenders.push(`${file}:${i + 1}: ${trimmed}`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });
});
