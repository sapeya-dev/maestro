import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DropZone } from './DropZone';

const drop = (zone: Element, files: File[]) => fireEvent.drop(zone, { dataTransfer: { files } });

describe('DropZone validates dropped files against accept (#183)', () => {
  it('ignores a dropped file whose type does not match accept', () => {
    const onFileChange = vi.fn();
    const { container } = render(<DropZone label="Cover" accept="image/*" onFileChange={onFileChange} />);
    drop(container.firstElementChild!, [new File(['x'], 'doc.pdf', { type: 'application/pdf' })]);
    expect(container.querySelector('.m-dropzone-name')).toBeNull();
    expect(container.firstElementChild).not.toHaveAttribute('data-filled');
    expect(onFileChange).not.toHaveBeenCalled();
  });

  it('keeps the current file when a non-matching file is dropped', () => {
    const onFileChange = vi.fn();
    const { container } = render(<DropZone label="Cover" accept="image/*" onFileChange={onFileChange} />);
    const zone = container.firstElementChild!;
    drop(zone, [new File(['x'], 'a.png', { type: 'image/png' })]);
    drop(zone, [new File(['x'], 'doc.pdf', { type: 'application/pdf' })]);
    expect(container.querySelector('.m-dropzone-name')).toHaveTextContent('a.png');
    expect(onFileChange).toHaveBeenCalledTimes(1);
  });

  it('takes the first dropped file that matches an extension or an exact MIME type', () => {
    const onFileChange = vi.fn();
    const { container } = render(<DropZone label="Notes" accept=".txt, application/pdf" onFileChange={onFileChange} />);
    const zone = container.firstElementChild!;
    drop(zone, [
      new File(['x'], 'a.png', { type: 'image/png' }),
      new File(['x'], 'b.TXT', { type: '' }),
      new File(['x'], 'c.pdf', { type: 'application/pdf' }),
    ]);
    expect(onFileChange).toHaveBeenCalledTimes(1);
    expect(onFileChange.mock.calls[0][0].name).toBe('b.TXT');
    drop(zone, [new File(['x'], 'c.pdf', { type: 'application/pdf' })]);
    expect(onFileChange.mock.calls[1][0].name).toBe('c.pdf');
  });
});
