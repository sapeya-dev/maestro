import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import rawCss from './OtpInput.css?raw';
import { normalizeCss } from '../../../test/normalizeCss';
const css = normalizeCss(rawCss);
import { OtpInput } from './OtpInput';

const boxes = () => screen.getAllByRole('textbox');

describe('OtpInput', () => {
  it('is one code: paste fills the boxes and the last digit completes it, axe', async () => {
    const onComplete = vi.fn();
    const { container } = render(<OtpInput label="Código" name="otp" onComplete={onComplete} />);
    expect(boxes()[0]).toHaveAttribute('autocomplete', 'one-time-code');
    expect(boxes()[0]).toHaveAttribute('inputmode', 'numeric');
    await userEvent.click(boxes()[0]);
    await userEvent.paste('123456');
    expect(onComplete).toHaveBeenCalledWith('123456');
    expect(document.querySelector('input[name="otp"]')).toHaveValue('123456');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('moves back on backspace and keeps a resend countdown', async () => {
    const onResend = vi.fn();
    render(<OtpInput label="Código" cooldown={2} onResend={onResend} />);
    await userEvent.type(boxes()[0], '1');
    expect(boxes()[1]).toHaveFocus();
    await userEvent.keyboard('{Backspace}');
    expect(boxes()[0]).toHaveFocus();
    const resend = screen.getByRole('button', { name: /Resend code en 2 s/ });
    expect(resend).toBeDisabled();
    expect(screen.getByText(/Puedes reenviar en 2 segundos/)).toBeInTheDocument();
  });

  it('shakes on error and flashes instead when motion is reduced', () => {
    render(<OtpInput label="Código" invalid error="Código incorrecto" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Código incorrecto');
    expect(css).toContain('@keyframes m-otp-shake');
    expect(css).toContain('[data-reduced-motion="true"] .m-otp[data-invalid] .m-otp-box');
    expect(css).not.toMatch(/margin-left|padding-left/);
  });
});
