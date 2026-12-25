import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Pagination } from './Pagination';

describe('Pagination clamps the current page when count shrinks (#155)', () => {
  it('moves to the last page and reports it', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    function Demo() {
      const [count, setCount] = useState(10);
      return (
        <div>
          <Pagination count={count} defaultPage={8} totalItems={count * 20} onPageChange={onPageChange} />
          <button onClick={() => setCount(3)}>shrink</button>
        </div>
      );
    }
    render(<Demo />);
    await user.click(screen.getByRole('button', { name: 'shrink' }));
    expect(screen.getByRole('navigation')).toHaveTextContent('41–60 of 60');
    expect(document.querySelectorAll('[aria-current="page"]')).toHaveLength(1);
    expect(document.querySelector('[aria-current="page"]')).toHaveTextContent('3');
    expect(onPageChange).toHaveBeenCalledTimes(1);
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it('leaves a page that is still in range alone', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    function Demo() {
      const [count, setCount] = useState(10);
      return (
        <div>
          <Pagination count={count} defaultPage={2} onPageChange={onPageChange} />
          <button onClick={() => setCount(5)}>shrink</button>
        </div>
      );
    }
    render(<Demo />);
    await user.click(screen.getByRole('button', { name: 'shrink' }));
    expect(document.querySelector('[aria-current="page"]')).toHaveTextContent('2');
    expect(onPageChange).not.toHaveBeenCalled();
  });
});
