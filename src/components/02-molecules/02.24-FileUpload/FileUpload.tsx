import { useEffect, useRef, useState, type DragEvent, type Ref } from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { Icon } from '../../01-atoms/01.22-Icon/Icon';
import { IconButton } from '../../01-atoms/01.25-IconButton/IconButton';
import './FileUpload.css';

export interface UploadContext {
  signal: AbortSignal;
  /** 0–100. A lower number than the last one is ignored. */
  onProgress: (value: number) => void;
}

type RowStatus = 'uploading' | 'done' | 'error' | 'cancelled';

interface Row {
  id: string;
  file: File;
  progress: number;
  status: RowStatus;
  error?: string;
  preview?: string;
  controller: AbortController;
}

export interface FileUploadProps extends Pick<DataApi, 'density' | 'motion'> {
  label: string;
  hint?: string;
  accept?: string;
  /** Bytes. */
  maxSize?: number;
  maxFiles?: number;
  onUpload: (file: File, context: UploadContext) => Promise<void>;
  /** Disables choosing and dropping files (#114). Uploads already started keep running. */
  disabled?: boolean;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

/**
 * File upload (D2, V11, U18). Drop or choose files. Each row shows progress, and can be
 * cancelled or retried. The zone highlights while something is dragged over it.
 * Use when a file has to leave the browser. Do not use it for a single image preview
 * with no upload (that is the drop zone). Motion is subtle: the bar scales on transform.
 */
export function FileUpload({
  label,
  hint,
  accept,
  maxSize,
  maxFiles = 8,
  onUpload,
  disabled = false,
  density,
  motion = 'subtle',
  className,
  ref,
}: FileUploadProps) {
  const { t } = useLocale();
  const input = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [dragging, setDragging] = useState(false);
  const [notice, setNotice] = useState('');
  const [live, setLive] = useState('');
  const seq = useRef(0);
  const rowsRef = useRef<Row[]>([]);
  useEffect(() => {
    rowsRef.current = rows;
  }, [rows]);

  // Preview object URLs keep the image data in memory until revoked (#126).
  useEffect(
    () => () => {
      for (const row of rowsRef.current) {
        if (row.preview) URL.revokeObjectURL?.(row.preview);
      }
    },
    [],
  );

  const take = (list: FileList | File[]) => {
    if (disabled) return;
    const incoming = [...list];
    let room = maxFiles - rows.filter((row) => row.status !== 'cancelled').length;
    let overflow = false;
    const problems: string[] = [];
    // Only files that pass the size and type checks take a slot, so a rejected file
    // does not push a valid one out of the batch (#163).
    for (const file of incoming) {
      if (!rejectReason(file, t, accept, maxSize) && room <= 0) {
        overflow = true;
        continue;
      }
      if (!rejectReason(file, t, accept, maxSize)) room--;
      const problem = add(file);
      if (problem) problems.push(problem);
    }
    // Report every file rejected from this batch, whatever its position, instead of letting
    // a later accepted file clear the notice (#164).
    const messages = [...problems, ...(overflow ? [t('fileUpload.maxFiles', { max: maxFiles })] : [])];
    setNotice(messages.join(' '));
  };

  /** Adds the file, or returns the reason it was rejected. */
  const add = (file: File): string => {
    const problem = rejectReason(file, t, accept, maxSize);
    if (problem) return problem;
    const id = `f${++seq.current}`;
    const controller = new AbortController();
    const preview = file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined;
    const row: Row = { id, file, progress: 0, status: 'uploading', preview, controller };
    setRows((current) => [row, ...current]);
    void run(row, onUpload, setRows, setLive, t);
    return '';
  };

  const retry = (row: Row) => {
    const controller = new AbortController();
    const next = { ...row, controller, progress: 0, status: 'uploading' as const, error: undefined };
    setRows((current) => current.map((item) => (item.id === row.id ? next : item)));
    void run(next, onUpload, setRows, setLive, t);
  };

  return (
    <div
      ref={ref}
      className={cx('m-upload', className)}
      data-dragging={dragging || undefined}
      data-disabled={disabled || undefined}
      {...dataApi({ density, motion })}
      onDragOver={(event) => {
        if (disabled) return;
        over(event, setDragging);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        if (event.dataTransfer.files.length) take(event.dataTransfer.files);
      }}
    >
      <label className="m-upload-label">
        <Icon name="upload" />
        <span>{label}</span>
        {hint && <span className="m-upload-hint">{hint}</span>}
        <input
          ref={input}
          className="m-upload-input"
          type="file"
          accept={accept}
          multiple
          disabled={disabled}
          onChange={(event) => {
            if (event.target.files) take(event.target.files);
            event.target.value = '';
          }}
        />
      </label>
      {notice && (
        <p className="m-upload-notice" role="alert">
          {notice}
        </p>
      )}
      <ul className="m-upload-list">
        {rows.map((row) => (
          <FileRow
            key={row.id}
            row={row}
            onCancel={() => {
              row.controller.abort();
              mark(setRows, row.id, { status: 'cancelled' });
            }}
            onRetry={() => retry(row)}
          />
        ))}
      </ul>
      <p className="m-sr-only" aria-live="polite">
        {live}
      </p>
    </div>
  );
}

function FileRow({ row, onCancel, onRetry }: { row: Row; onCancel: () => void; onRetry: () => void }) {
  const { t } = useLocale();
  return (
    <li className="m-upload-row" data-status={row.status}>
      {row.preview ? <img className="m-upload-preview" src={row.preview} alt="" /> : <Icon name="folder" />}
      <span className="m-upload-name">{row.file.name}</span>
      <span className="m-upload-meta">
        {row.status === 'error'
          ? row.error
          : row.status === 'done'
            ? t('common.done')
            : row.status === 'cancelled'
              ? t('fileUpload.cancelled')
              : `${row.progress}%`}
      </span>
      <span className="m-upload-track" aria-hidden="true">
        <span className="m-upload-fill" style={{ transform: `scaleX(${row.progress / 100})` }} />
      </span>
      {row.status === 'uploading' && (
        <IconButton
          icon="x"
          label={t('fileUpload.cancelFile', { name: row.file.name })}
          tooltip={false}
          size="sm"
          onClick={onCancel}
        />
      )}
      {row.status === 'error' && (
        <IconButton
          icon="play"
          label={t('fileUpload.retryFile', { name: row.file.name })}
          tooltip={false}
          size="sm"
          onClick={onRetry}
        />
      )}
    </li>
  );
}

async function run(
  row: Row,
  onUpload: FileUploadProps['onUpload'],
  setRows: (fn: (rows: Row[]) => Row[]) => void,
  setLive: (text: string) => void,
  t: ReturnType<typeof useLocale>['t'],
) {
  const onProgress = (value: number) => {
    const next = Math.max(0, Math.min(100, value));
    setRows((current) =>
      current.map((item) =>
        item.id === row.id && item.status === 'uploading' ? { ...item, progress: Math.max(item.progress, next) } : item,
      ),
    );
    setLive(`${row.file.name}, ${Math.round(next)}%`);
  };
  try {
    await onUpload(row.file, { signal: row.controller.signal, onProgress });
    if (row.controller.signal.aborted) return;
    setRows((current) =>
      current.map((item) =>
        item.id === row.id && item.status === 'uploading' ? { ...item, status: 'done', progress: 100 } : item,
      ),
    );
    setLive(`${row.file.name}, ${t('common.done')}`);
  } catch (error) {
    if (row.controller.signal.aborted) return;
    const message = error instanceof Error ? error.message : t('fileUpload.failed');
    setRows((current) =>
      current.map((item) => (item.id === row.id ? { ...item, status: 'error', error: message } : item)),
    );
    setLive(`${row.file.name}, ${t('fileUpload.error')}`);
  }
}

function mark(setRows: (fn: (rows: Row[]) => Row[]) => void, id: string, patch: Partial<Row>) {
  setRows((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
}

function over(event: DragEvent, setDragging: (value: boolean) => void) {
  event.preventDefault();
  setDragging(true);
}

function rejectReason(file: File, t: ReturnType<typeof useLocale>['t'], accept?: string, maxSize?: number) {
  if (maxSize != null && file.size > maxSize) {
    // Limits under 1 KB would round to "0 KB"; report them in bytes instead (#185).
    if (maxSize < 1000) return t('fileUpload.tooLargeBytes', { name: file.name, maxBytes: maxSize });
    return t('fileUpload.tooLarge', { name: file.name, maxKb: Math.round(maxSize / 1000) });
  }
  if (accept && !accepted(file, accept)) return t('fileUpload.wrongType', { name: file.name, accept });
  return '';
}

function accepted(file: File, accept: string) {
  return accept.split(',').some((rule) => {
    const item = rule.trim().toLowerCase();
    if (item.endsWith('/*')) return file.type.startsWith(item.slice(0, -1));
    if (item.startsWith('.')) return file.name.toLowerCase().endsWith(item);
    return file.type === item;
  });
}
