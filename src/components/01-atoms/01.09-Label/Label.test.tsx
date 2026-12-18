import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { Label } from './Label';

describe('Label', () => {
  it('names its control and speaks the required mark', async () => {
    const { container } = render(
      <>
        <Label htmlFor="n" requirement="required">
          Nombre
        </Label>
        <input id="n" />
      </>,
    );
    expect(screen.getByRole('textbox', { name: /Nombre.*required/ })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('shows an optional note', () => {
    render(<Label requirement="optional">Empresa</Label>);
    expect(screen.getByText('(optional)')).toBeVisible();
  });
});
