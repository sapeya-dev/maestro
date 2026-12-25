export type CsvCell = string | number | boolean | bigint | Date | null | undefined;

export interface CsvColumn<T> {
  /** Column title written in the header row. */
  header: string;
  /** Cell value for a row. Return raw values; escaping is handled by toCsv. */
  value: (row: T) => CsvCell;
}

export interface CsvOptions {
  /** Field separator. Use ";" where "," is the decimal separator (e.g. es, de). Default ",". */
  delimiter?: string;
  /** Line ending. Default CRLF (RFC 4180). */
  newline?: '\r\n' | '\n';
  /** Prefix a UTF-8 BOM so Excel detects the encoding. Default false for toCsv, true for downloadCsv. */
  bom?: boolean;
  /** Write the header row. Default true. */
  header?: boolean;
  /**
   * Neutralise text that spreadsheet apps would run as a formula (cells starting with
   * = + - @, tab or CR) by prefixing a single quote. Default true.
   */
  escapeFormulas?: boolean;
}

const FORMULA_START = /^[=+\-@\t\r]/;
/** Plain numbers such as "-12.5" or "-1,5" are data, not formulas. */
const PLAIN_NUMBER = /^[+-]?\d+(?:[.,]\d+)?$/;

function cellText(value: CsvCell): { text: string; textual: boolean } {
  if (value === null || value === undefined) return { text: '', textual: false };
  if (typeof value === 'number') return { text: Number.isFinite(value) ? String(value) : '', textual: false };
  if (typeof value === 'bigint' || typeof value === 'boolean') return { text: String(value), textual: false };
  if (value instanceof Date) return { text: Number.isNaN(value.getTime()) ? '' : value.toISOString(), textual: false };
  return { text: value, textual: true };
}

function escapeCell(value: CsvCell, delimiter: string, escapeFormulas: boolean): string {
  const { text: rawText, textual } = cellText(value);
  let text = rawText;
  if (textual && escapeFormulas && FORMULA_START.test(text) && !PLAIN_NUMBER.test(text)) {
    text = "'" + text;
  }
  const needsQuotes =
    text.includes(delimiter) ||
    text.includes('"') ||
    text.includes('\n') ||
    text.includes('\r') ||
    /^\s|\s$/.test(text);
  if (needsQuotes) text = '"' + text.replace(/"/g, '""') + '"';
  return text;
}

/**
 * Serialises rows to CSV (RFC 4180) and neutralises spreadsheet formula injection (#125).
 * Text starting with =, +, -, @, tab or CR is prefixed with a single quote; real numbers,
 * including negative ones, are written unchanged.
 */
export function toCsv<T>(
  rows: ReadonlyArray<T>,
  columns: ReadonlyArray<CsvColumn<T>>,
  options: CsvOptions = {},
): string {
  const { delimiter = ',', newline = '\r\n', bom = false, header = true, escapeFormulas = true } = options;
  const lines: string[] = [];
  if (header) {
    lines.push(columns.map((column) => escapeCell(column.header, delimiter, escapeFormulas)).join(delimiter));
  }
  for (const row of rows) {
    lines.push(columns.map((column) => escapeCell(column.value(row), delimiter, escapeFormulas)).join(delimiter));
  }
  return (bom ? '\uFEFF' : '') + lines.join(newline) + (lines.length ? newline : '');
}

export interface DownloadCsvOptions extends CsvOptions {
  /** MIME type. Default "text/csv;charset=utf-8". */
  mimeType?: string;
}

/**
 * Downloads CSV text as a file in the browser. Returns false without a DOM (SSR) or
 * when downloads are unavailable. Adds a UTF-8 BOM unless "bom: false" is passed.
 */
export function downloadCsv(filename: string, csv: string, options: DownloadCsvOptions = {}): boolean {
  if (typeof document === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
    return false;
  }
  const { bom = true, mimeType = 'text/csv;charset=utf-8' } = options;
  const body = bom && !csv.startsWith('\uFEFF') ? '\uFEFF' + csv : csv;
  const url = URL.createObjectURL(new Blob([body], { type: mimeType }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
  return true;
}
