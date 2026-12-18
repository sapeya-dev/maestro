import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { FieldMessage } from './FieldMessage';

describe('FieldMessage', () => {
  it('describes a field, has an icon and is polite for errors', async () => {
    const { container } = render(
      <>
        <input aria-label="Email" aria-describedby="e" />
        <FieldMessage id="e" tone="danger">
          Falta la @. Escribe nombre@dominio.com
        </FieldMessage>
      </>,
    );
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription(/Falta la @/);
    const msg = container.querySelector('#e')!;
    expect(msg).toHaveAttribute('aria-live', 'polite');
    expect(msg.querySelector('svg')).not.toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('reserves its line when empty, without an icon', () => {
    const { container } = render(<FieldMessage id="h" />);
    const msg = container.querySelector('#h')!;
    expect(msg).toHaveAttribute('data-empty');
    expect(msg.querySelector('svg')).toBeNull();
  });
});
