import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { useMediaQuery, usePrevious } from './index';

function Harness() {
  const [count, setCount] = useState(1);
  const prev = usePrevious(count);
  const narrow = useMediaQuery('(max-width: 640px)');
  return (
    <div>
      <span data-testid="vals">{`${count}|${prev ?? 'none'}|${narrow}`}</span>
      <button type="button" onClick={() => setCount((c) => c + 1)}>
        Inc
      </button>
    </div>
  );
}

describe('public hooks (#62)', () => {
  it('tracks previous value across renders and evaluates media queries safely', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    expect(screen.getByTestId('vals')).toHaveTextContent('1|none|false');

    await user.click(screen.getByRole('button', { name: 'Inc' }));
    expect(screen.getByTestId('vals')).toHaveTextContent('2|1|false');

    await user.click(screen.getByRole('button', { name: 'Inc' }));
    expect(screen.getByTestId('vals')).toHaveTextContent('3|2|false');
  });

  it('renders cleanly during SSR', () => {
    const html = renderToString(<Harness />);
    expect(html).toContain('1|none|false');
  });
});
