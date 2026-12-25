import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { LocaleProvider } from '../../../i18n';
import { FileUpload } from './FileUpload';

const file = (name: string, size: number) => {
  const f = new File(['x'], name, { type: 'application/pdf' });
  Object.defineProperty(f, 'size', { value: size });
  return f;
};

async function reject(maxSize: number) {
  const input = document.querySelector('input[type=file]') as HTMLInputElement;
  await userEvent.upload(input, [file('big.pdf', 5000)]);
  const text = screen.getByRole('alert').textContent;
  expect(maxSize).toBeGreaterThan(0);
  return text;
}

describe('FileUpload size limit message (#185)', () => {
  it('reports a limit below 1 KB in bytes instead of 0 KB', async () => {
    const { unmount } = render(<FileUpload label="Attach" maxSize={100} onUpload={async () => {}} />);
    expect(await reject(100)).toBe('big.pdf is too large. Maximum size is 100 bytes.');
    unmount();
    render(<FileUpload label="Attach" maxSize={499} onUpload={async () => {}} />);
    expect(await reject(499)).toBe('big.pdf is too large. Maximum size is 499 bytes.');
  });

  it('reports a one-byte limit in the singular', async () => {
    render(<FileUpload label="Attach" maxSize={1} onUpload={async () => {}} />);
    expect(await reject(1)).toBe('big.pdf is too large. Maximum size is 1 byte.');
  });

  it('reports the limit in bytes in Spanish too', async () => {
    render(
      <LocaleProvider locale="es">
        <FileUpload label="Attach" maxSize={200} onUpload={async () => {}} />
      </LocaleProvider>,
    );
    expect(await reject(200)).toBe('big.pdf pesa demasiado. El m\u00e1ximo es 200 bytes.');
  });

  it('still reports limits of 1 KB and above in KB', async () => {
    render(<FileUpload label="Attach" maxSize={1500} onUpload={async () => {}} />);
    expect(await reject(1500)).toBe('big.pdf is too large. Maximum size is 2 KB.');
  });
});
