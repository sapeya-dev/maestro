import { useEffect, useId, useRef, useState, type ComponentProps, type DragEvent, type Ref } from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { Icon } from '../../01-atoms/01.22-Icon/Icon';
import './DropZone.css';

export interface DropZoneProps extends Omit<ComponentProps<'div'>, 'ref' | 'onChange'>, Pick<DataApi, 'motion'> {
  /** Names the control for everyone: "Foto de portada". */
  label: string;
  hint?: string;
  accept?: string;
  onFileChange?: (file: File | null) => void;
  removeLabel?: string;
  /** Spoken when a file lands: "Archivo seleccionado: {name}" */
  selectedText?: (name: string) => string;
  disabled?: boolean;
  ref?: Ref<HTMLDivElement>;
}

/**
 * DropZone · drop physics: the idle icon floats up while a file hovers, the zone squashes and springs on drop,
 * and an image file morphs the zone into its preview. A real file input sits underneath, so click, keyboard
 * and assistive tech work the same as dropping.
 */
export function DropZone({
  label,
  hint: hintProp,
  accept = 'image/*',
  onFileChange,
  removeLabel: removeLabelProp,
  selectedText: selectedTextProp,
  disabled = false,
  motion,
  className,
  ref,
  ...rest
}: DropZoneProps) {
  const { t } = useLocale();
  const hint = hintProp ?? t('dropZone.hint');
  const removeLabel = removeLabelProp ?? t('common.remove');
  const selectedText = selectedTextProp ?? ((name: string) => t('dropZone.selected', { name }));
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [dropped, setDropped] = useState(0);
  const [state, setState] = useState<{ file: File; url: string | null } | null>(null);
  const file = state?.file ?? null;
  const url = state?.url ?? null;
  const urlRef = useRef<string | null>(null);
  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL?.(urlRef.current);
    },
    [],
  );

  const take = (f: File | null) => {
    if (urlRef.current) URL.revokeObjectURL?.(urlRef.current);
    const u =
      f && f.type.startsWith('image/') && typeof URL.createObjectURL === 'function' ? URL.createObjectURL(f) : null;
    urlRef.current = u;
    setState(f ? { file: f, url: u } : null);
    if (f) setDropped((n) => n + 1);
    onFileChange?.(f);
  };
  const over = (e: DragEvent) => {
    if (disabled) return;
    e.preventDefault();
    setDragging(true);
  };
  const leave = (e: DragEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
  };
  const drop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    // The picker honours accept; dropped files must too, so take the first file that matches (#183).
    const f = [...(e.dataTransfer.files ?? [])].find((file) => accepted(file, accept));
    if (f) take(f);
  };

  return (
    <div
      {...rest}
      ref={ref}
      className={cx('m-dropzone', className)}
      {...dataApi({ motion })}
      data-dragging={dragging || undefined}
      data-filled={file ? '' : undefined}
      data-disabled={disabled || undefined}
      data-drop={dropped % 2 === 0 ? 'a' : 'b'}
      data-landed={dropped > 0 || undefined}
      onDragEnter={over}
      onDragOver={over}
      onDragLeave={leave}
      onDrop={drop}
    >
      <label htmlFor={id} className="m-dropzone-label">
        <span className="m-dropzone-prompt">
          <Icon name="upload" size="lg" className="m-dropzone-icon" />
          <span className="m-dropzone-title">{label}</span>
          <span className="m-dropzone-hint">{hint}</span>
        </span>
        {file && (
          <span className="m-dropzone-result">
            {url ? <img src={url} alt="" className="m-dropzone-img" /> : null}
            <span className="m-dropzone-name">{file.name}</span>
          </span>
        )}
      </label>
      <input
        ref={input}
        id={id}
        type="file"
        accept={accept}
        className="m-dropzone-input"
        disabled={disabled}
        onChange={(e) => take(e.target.files?.[0] ?? null)}
      />
      {file && (
        <button
          type="button"
          className="m-dropzone-remove"
          aria-label={removeLabel + ': ' + file.name}
          onClick={() => {
            if (input.current) input.current.value = '';
            take(null);
            // The remove button unmounts with the file; move focus to the input instead of the body (#184).
            input.current?.focus();
          }}
        >
          <Icon name="x" size="sm" />
        </button>
      )}
      <span className="m-sr-only" role="status">
        {file ? selectedText(file.name) : ''}
      </span>
    </div>
  );
}

function accepted(file: File, accept: string) {
  const rules = accept
    .split(',')
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0) return true;
  return rules.some((rule) => {
    if (rule.endsWith('/*')) return file.type.toLowerCase().startsWith(rule.slice(0, -1));
    if (rule.startsWith('.')) return file.name.toLowerCase().endsWith(rule);
    return file.type.toLowerCase() === rule;
  });
}
