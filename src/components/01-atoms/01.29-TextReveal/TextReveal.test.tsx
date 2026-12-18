import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { TextReveal } from './TextReveal';

describe('TextReveal', () => {
  it('renders every line in order with its stagger index and passes axe', async () => {
    const { container } = render(
      <p>
        <TextReveal lines={['Pull request abierta', 'Revisión pedida a 3 personas']} />
      </p>,
    );
    const lines = container.querySelectorAll('.m-reveal-line');
    expect(lines).toHaveLength(2);
    expect((lines[1] as HTMLElement).style.getPropertyValue('--i')).toBe('1');
    expect(screen.getByText('Pull request abierta')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
