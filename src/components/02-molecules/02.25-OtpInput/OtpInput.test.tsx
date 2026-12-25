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
    const resend = screen.getByRole('button', { name: /Resend code in 2 s/ });
    expect(resend).toBeDisabled();
    expect(screen.getByText(/You can resend in 2 seconds/)).toBeInTheDocument();
  });

  it('shakes on error and flashes instead when motion is reduced', () => {
    render(<OtpInput label="Código" invalid error="Código incorrecto" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Código incorrecto');
    expect(css).toContain('@keyframes m-otp-shake');
    expect(css).toContain('[data-reduced-motion="true"] .m-otp[data-invalid] .m-otp-box');
    expect(css).not.toMatch(/margin-left|padding-left/);
  });

  it('moves between boxes with the arrow keys, Home and End without changing the code (#135)', async () => {
    const user = userEvent.setup();
    const { container } = render(<OtpInput label="Código" defaultValue="123456" />);
    const boxes = () => [...container.querySelectorAll<HTMLInputElement>('.m-otp-box')];
    const focused = () => boxes().indexOf(document.activeElement as HTMLInputElement);
    boxes()[2].focus();
    await user.keyboard('{ArrowLeft}');
    expect(focused()).toBe(1);
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(focused()).toBe(3);
    await user.keyboard('{Home}');
    expect(focused()).toBe(0);
    await user.keyboard('{ArrowLeft}');
    expect(focused()).toBe(0);
    await user.keyboard('{End}');
    expect(focused()).toBe(5);
    await user.keyboard('{ArrowRight}');
    expect(focused()).toBe(5);
    expect(
      boxes()
        .map((b) => b.value)
        .join(''),
    ).toBe('123456');
  });

  it('mirrors horizontal arrow keys in RTL (#135)', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <div dir="rtl">
        <OtpInput label="Código" defaultValue="123456" />
      </div>,
    );
    const boxes = () => [...container.querySelectorAll<HTMLInputElement>('.m-otp-box')];
    const focused = () => boxes().indexOf(document.activeElement as HTMLInputElement);
    boxes()[2].focus();
    await user.keyboard('{ArrowRight}');
    expect(focused()).toBe(1);
    await user.keyboard('{ArrowLeft}');
    expect(focused()).toBe(2);
  });
});
