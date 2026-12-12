import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { DropZone } from './DropZone';

afterEach(() => vi.unstubAllGlobals());

describe('DropZone', () => {
  it('has a real file input named by its label and passes axe', async () => {
    const { container } = render(<DropZone label="Foto de portada" />);
    expect(screen.getByLabelText(/Foto de portada/)).toHaveAttribute('type', 'file');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('marks dragging while a file hovers, then morphs to the preview on drop and announces it', () => {
    URL.createObjectURL = vi.fn(() => 'blob:x');
    URL.revokeObjectURL = vi.fn();
    const onFileChange = vi.fn();
    const { container } = render(<DropZone label="Foto de portada" onFileChange={onFileChange} />);
    const zone = container.firstElementChild!;
    fireEvent.dragOver(zone);
    expect(zone).toHaveAttribute('data-dragging');
    const file = new File(['x'], 'portada.png', { type: 'image/png' });
    fireEvent.drop(zone, { dataTransfer: { files: [file] } });
    expect(zone).not.toHaveAttribute('data-dragging');
    expect(zone).toHaveAttribute('data-filled');
    expect(onFileChange).toHaveBeenCalledWith(file);
    expect(container.querySelector('.m-dropzone-img')).toHaveAttribute('src', 'blob:x');
    expect(screen.getByRole('status')).toHaveTextContent('Archivo seleccionado: portada.png');
  });

  it('picks with the input and removes with the button', async () => {
    const user = userEvent.setup();
    const onFileChange = vi.fn();
    const { container } = render(<DropZone label="Adjunto" accept="text/plain" onFileChange={onFileChange} />);
    await user.upload(screen.getByLabelText(/Adjunto/), new File(['a'], 'nota.txt', { type: 'text/plain' }));
    expect(container.querySelector('.m-dropzone-img')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Quitar: nota.txt' }));
    expect(onFileChange).toHaveBeenLastCalledWith(null);
    expect(container.firstElementChild).not.toHaveAttribute('data-filled');
  });
});
