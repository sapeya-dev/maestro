import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FileUpload } from './FileUpload';

const file = (name: string, size = 10) => {
  const f = new File(['x'], name, { type: 'application/pdf' });
  Object.defineProperty(f, 'size', { value: size });
  return f;
};
const names = () => [...document.querySelectorAll('.m-upload-name')].map((n) => n.textContent);

describe('FileUpload maxFiles (#163)', () => {
  it('does not let a rejected file take the slot of a valid file in the same batch', async () => {
    const onUpload = vi.fn(async () => {});
    render(<FileUpload label="Attach" maxFiles={1} maxSize={100} onUpload={onUpload} />);
    const input = document.querySelector('input[type=file]') as HTMLInputElement;
    await userEvent.upload(input, [file('big.pdf', 5000), file('ok.pdf')]);
    expect(names()).toEqual(['ok.pdf']);
    expect(onUpload).toHaveBeenCalledTimes(1);
  });

  it('still ignores valid files beyond maxFiles and says how many are allowed', async () => {
    render(<FileUpload label="Attach" maxFiles={2} maxSize={100} onUpload={async () => {}} />);
    const input = document.querySelector('input[type=file]') as HTMLInputElement;
    await userEvent.upload(input, [file('a.pdf'), file('b.pdf'), file('c.pdf')]);
    expect(names()).toEqual(['b.pdf', 'a.pdf']);
    expect(screen.getByRole('alert')).toHaveTextContent('Up to 2 files allowed');
  });
});
