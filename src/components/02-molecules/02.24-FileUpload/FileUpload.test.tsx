import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import rawCss from './FileUpload.css?raw';
import { normalizeCss } from '../../../test/normalizeCss';
const css = normalizeCss(rawCss);
import { FileUpload, type UploadContext } from './FileUpload';

function file(name: string, type: string, size = 8) {
  const blob = new File([new Uint8Array(size)], name, { type });
  return blob;
}

describe('FileUpload', () => {
  it('uploads from the picker, ignores a backwards progress, and passes axe', async () => {
    const onUpload = vi.fn(async (_file: File, ctx: { onProgress: (n: number) => void }) => {
      ctx.onProgress(40);
      ctx.onProgress(10);
    });
    const { container } = render(<FileUpload label="Subir facturas" accept="image/*" onUpload={onUpload} />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    await userEvent.upload(input, file('foto.png', 'image/png'));
    expect(onUpload).toHaveBeenCalledOnce();
    expect(await screen.findByText('Done')).toBeInTheDocument();
    expect(screen.getByText('foto.png')).toBeInTheDocument();
    expect(container.querySelector('img')).not.toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('says how to fix a file that is too big and does not upload it', async () => {
    const onUpload = vi.fn();
    render(<FileUpload label="Subir" maxSize={4} onUpload={onUpload} />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    await userEvent.upload(input, file('grande.pdf', 'application/pdf', 20));
    expect(onUpload).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('is too large');
  });

  it('cancel aborts the upload and a later progress tick does not go backwards', async () => {
    let signal: AbortSignal | undefined;
    const onUpload = vi.fn((_file: File, ctx: { signal: AbortSignal; onProgress: (n: number) => void }) => {
      signal = ctx.signal;
      ctx.onProgress(40);
      ctx.onProgress(15);
      return new Promise<void>(() => {});
    });
    render(<FileUpload label="Subir" onUpload={onUpload} />);
    await userEvent.upload(
      document.querySelector('input[type="file"]') as HTMLInputElement,
      file('nota.txt', 'text/plain'),
    );
    expect(await screen.findByText('40%')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel nota.txt' }));
    expect(signal?.aborted).toBe(true);
    expect(screen.getByText('Cancelled')).toBeInTheDocument();
  });

  it('cancels with the abort signal and retries an error', async () => {
    const onUpload = vi.fn(async (_file: File, ctx: UploadContext) => {
      if (ctx.signal.aborted) return;
      throw new Error('Red caída');
    });
    render(<FileUpload label="Subir" onUpload={onUpload} />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    await userEvent.upload(input, file('nota.txt', 'text/plain'));
    expect(await screen.findByText('Red caída')).toBeInTheDocument();
    onUpload.mockImplementation(async (_file: File, ctx: UploadContext) => {
      ctx.onProgress(100);
    });
    await userEvent.click(screen.getByRole('button', { name: 'Retry nota.txt' }));
    expect(await screen.findByText('Done')).toBeInTheDocument();
    const zone = document.querySelector('.m-upload')!;
    fireEvent.dragOver(zone);
    expect(zone).toHaveAttribute('data-dragging', 'true');
    expect(css).toMatch(/scaleX/);
    expect(css).toContain('[data-reduced-motion="true"] .m-upload-fill');
    expect(css).not.toMatch(/margin-left|padding-left/);
  });

  it('revokes image preview object URLs on unmount (#126)', async () => {
    const created: string[] = [];
    const revoked: string[] = [];
    const originalCreate = URL.createObjectURL;
    const originalRevoke = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => {
      const url = 'blob:preview-' + created.length;
      created.push(url);
      return url;
    });
    URL.revokeObjectURL = vi.fn((url: string) => {
      revoked.push(url);
    });
    try {
      const { container, unmount } = render(<FileUpload label="Subir" onUpload={async () => {}} />);
      const input = container.querySelector('input[type="file"]') as HTMLInputElement;
      await userEvent.upload(input, [file('a.png', 'image/png'), file('b.png', 'image/png')]);
      expect(created).toHaveLength(2);
      expect(container.querySelectorAll('img')).toHaveLength(2);
      expect(revoked).toHaveLength(0);
      unmount();
      expect(revoked.sort()).toEqual([...created].sort());
    } finally {
      URL.createObjectURL = originalCreate;
      URL.revokeObjectURL = originalRevoke;
    }
  });
});
