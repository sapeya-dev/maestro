import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { Textarea } from './Textarea';

describe('Textarea', () => {
  it('has a floating label and passes axe', async () => {
    const { container } = render(<Textarea label="Comentario" />);
    expect(screen.getByLabelText('Comentario').tagName).toBe('TEXTAREA');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('counts characters against maxLength and supports invalid', async () => {
    render(<Textarea label="Bio" maxLength={20} invalid />);
    const area = screen.getByLabelText('Bio');
    await userEvent.type(area, 'Hola');
    expect(screen.getByText('4/20')).toBeInTheDocument();
    expect(area).toHaveAttribute('aria-invalid', 'true');
  });

  it('is never resized by hand; grows between minRows and maxRows, or fills its container', () => {
    const { container, rerender } = render(<Textarea label="Nota" minRows={2} maxRows={6} />);
    const area = screen.getByLabelText('Nota');
    expect(getComputedStyle(area).resize).toBe('none');
    expect(area).toHaveAttribute('rows', '2');
    const wrap = container.querySelector('.m-textarea') as HTMLElement;
    expect(wrap.style.getPropertyValue('--ta-min-rows')).toBe('2');
    expect(wrap.style.getPropertyValue('--ta-max-rows')).toBe('6');
    expect(wrap).not.toHaveAttribute('data-fill');
    rerender(<Textarea label="Nota" fill />);
    expect(container.querySelector('.m-textarea')).toHaveAttribute('data-fill');
  });
});
