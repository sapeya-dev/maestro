import { afterEach, describe, expect, it, vi } from 'vitest';
import { downloadCsv, toCsv, type CsvColumn } from './csv';

interface Invoice {
  number: string;
  client: string;
  total: number;
  note?: string | null;
}

const columns: Array<CsvColumn<Invoice>> = [
  { header: 'Number', value: (row) => row.number },
  { header: 'Client', value: (row) => row.client },
  { header: 'Total', value: (row) => row.total },
  { header: 'Note', value: (row) => row.note },
];

describe('toCsv (#125)', () => {
  it('writes RFC 4180 rows with CRLF and escapes separators, quotes and line breaks', () => {
    const csv = toCsv(
      [
        { number: 'F-1', client: 'Acme, SL', total: 12.5, note: 'Says "hi"' },
        { number: 'F-2', client: 'Beta\nSA', total: -3, note: null },
      ],
      columns,
    );
    expect(csv).toBe('Number,Client,Total,Note\r\nF-1,"Acme, SL",12.5,"Says ""hi"""\r\nF-2,"Beta\nSA",-3,\r\n');
  });

  it('neutralises formula injection in text but keeps negative numbers', () => {
    const csv = toCsv(
      [
        { number: '=HYPERLINK("http://x")', client: '+34 600', total: -42.5, note: '@SUM(A1)' },
        { number: '-2+3', client: '-12,5', total: 1, note: '\tcmd' },
      ],
      columns,
    );
    const lines = csv.split('\r\n');
    expect(lines[1]).toBe('"\'=HYPERLINK(""http://x"")",\'+34 600,-42.5,\'@SUM(A1)');
    expect(lines[2]).toBe('\'-2+3,"-12,5",1,\'\tcmd');
  });

  it('supports a semicolon delimiter, LF endings, no header and a BOM', () => {
    const csv = toCsv([{ number: 'F-1', client: 'Acme; SL', total: 1, note: '' }], columns, {
      delimiter: ';',
      newline: '\n',
      bom: true,
    });
    expect(csv).toBe('\uFEFFNumber;Client;Total;Note\nF-1;"Acme; SL";1;\n');
    expect(toCsv([], columns, { header: false })).toBe('');
    expect(toCsv([{ number: '=1', client: 'a', total: 0 }], columns, { escapeFormulas: false, header: false })).toBe(
      '=1,a,0,\r\n',
    );
  });
});

describe('downloadCsv (#125)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('creates an object URL, clicks a download link and revokes the URL', () => {
    vi.useFakeTimers();
    const create = vi.fn(() => 'blob:csv');
    const revoke = vi.fn();
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    expect(downloadCsv('invoices.csv', 'a,b\r\n')).toBe(true);
    expect(create).toHaveBeenCalledTimes(1);
    expect(click).toHaveBeenCalledTimes(1);
    expect(document.querySelector('a[download]')).toBeNull();
    vi.runAllTimers();
    expect(revoke).toHaveBeenCalledWith('blob:csv');
    vi.useRealTimers();
  });
});
