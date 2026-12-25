import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { FileUpload } from './FileUpload';

const file = (name: string, size = 10) => {
  const f = new File(['x'], name, { type: 'application/pdf' });
  Object.defineProperty(f, 'size', { value: size });
  return f;
};
const names = () => [...document.querySelectorAll('.m-upload-name')].map((n) => n.textContent);

describe('FileUpload batch rejection notice (#164)', () => {
  it('keeps the rejection notice when a rejected file comes before an accepted one', async () => {
    render(<FileUpload label="Attach" maxSize={100} onUpload={async () => {}} />);
    const input = document.querySelector('input[type=file]') as HTMLInputElement;
    await userEvent.upload(input, [file('big.pdf', 5000), file('ok.pdf')]);
    expect(names()).toEqual(['ok.pdf']);
    expect(screen.getByRole('alert')).toHaveTextContent('big.pdf is too large');
  });

  it('shows the rejection notice when the rejected file comes last', async () => {
    render(<FileUpload label="Attach" maxSize={100} onUpload={async () => {}} />);
    const input = document.querySelector('input[type=file]') as HTMLInputElement;
    await userEvent.upload(input, [file('ok.pdf'), file('big.pdf', 5000)]);
    expect(screen.getByRole('alert')).toHaveTextContent('big.pdf is too large');
  });

  it('clears an earlier notice when a later batch is fully accepted', async () => {
    render(<FileUpload label="Attach" maxSize={100} onUpload={async () => {}} />);
    const input = document.querySelector('input[type=file]') as HTMLInputElement;
    await userEvent.upload(input, [file('big.pdf', 5000)]);
    expect(screen.getByRole('alert')).toHaveTextContent('big.pdf is too large');
    await userEvent.upload(input, [file('ok.pdf')]);
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
