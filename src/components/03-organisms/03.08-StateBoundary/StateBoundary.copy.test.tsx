import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LocaleProvider } from '../../../i18n';
import { StateBoundary } from './StateBoundary';

const text = (locale: 'en' | 'es', status: 'empty' | 'error' | 'offline' | 'no-permission' | 'partial') => {
  const { container, unmount } = render(
    <LocaleProvider locale={locale}>
      <StateBoundary status={status}>
        <p>data</p>
      </StateBoundary>
    </LocaleProvider>,
  );
  const out = container.textContent;
  unmount();
  return out;
};

describe('StateBoundary default copy (#175)', () => {
  it('shows the partial notice in the active locale', () => {
    expect(text('en', 'partial')).toBe('dataSome data could not be loaded.');
    expect(text('es', 'partial')).toBe('dataAlgunos datos no se pudieron cargar.');
  });

  it('titles error, offline and no-permission states with their own message', () => {
    expect(text('en', 'error')).toBe('Something went wrong');
    expect(text('en', 'offline')).toBe('You are offline');
    expect(text('en', 'no-permission')).toBe('You do not have access');
    expect(text('es', 'error')).toBe('Algo ha ido mal');
    expect(text('es', 'offline')).toBe('No hay conexión');
    expect(text('es', 'no-permission')).toBe('No tienes acceso');
  });

  it('keeps the empty default title', () => {
    expect(text('en', 'empty')).toBe('Nothing here yet');
    expect(text('es', 'empty')).toBe('Nada por aquí');
  });

  it('lets an explicit title win', () => {
    const { container } = render(<StateBoundary status="error" title="Custom" />);
    expect(container.textContent).toBe('Custom');
  });
});
