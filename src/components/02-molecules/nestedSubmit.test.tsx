import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchField } from './02.10-SearchField/SearchField';
import { GooeySearch } from './02.15-GooeySearch/GooeySearch';
import { Pagination } from './02.09-Pagination/Pagination';

describe('inner search forms do not submit a surrounding form (#154)', () => {
  it('SearchField: Enter calls onSearch only', async () => {
    const user = userEvent.setup();
    const outer = vi.fn((e: React.FormEvent) => e.preventDefault());
    const onSearch = vi.fn();
    render(
      <form onSubmit={outer}>
        <SearchField label="Buscar" onSearch={onSearch} />
      </form>,
    );
    await user.type(screen.getByRole('searchbox'), 'xyz{Enter}');
    expect(onSearch).toHaveBeenCalledWith('xyz');
    expect(outer).not.toHaveBeenCalled();
  });

  it('GooeySearch: Enter calls onSearch only', async () => {
    const user = userEvent.setup();
    const outer = vi.fn((e: React.FormEvent) => e.preventDefault());
    const onSearch = vi.fn();
    render(
      <form onSubmit={outer}>
        <GooeySearch label="Buscar" defaultExpanded onSearch={onSearch} />
      </form>,
    );
    await user.type(screen.getByRole('searchbox'), 'xyz{Enter}');
    expect(onSearch).toHaveBeenCalledWith('xyz');
    expect(outer).not.toHaveBeenCalled();
  });

  it('Pagination jump: Enter changes the page only', async () => {
    const user = userEvent.setup();
    const outer = vi.fn((e: React.FormEvent) => e.preventDefault());
    const onPageChange = vi.fn();
    const { container } = render(
      <form onSubmit={outer}>
        <Pagination count={10} showJumpTo onPageChange={onPageChange} />
      </form>,
    );
    await user.type(container.querySelector('.m-pagination-jump') as HTMLInputElement, '4{Enter}');
    expect(onPageChange).toHaveBeenCalledWith(4);
    expect(outer).not.toHaveBeenCalled();
  });
});
