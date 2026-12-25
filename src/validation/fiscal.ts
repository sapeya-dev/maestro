/**
 * Spanish tax ids (DNI, NIE, CIF) and IBANs, checked the way the AEAT and ISO 13616 do (#112).
 * Pure functions: safe on the server and in any runtime. The server must check again.
 */

const DNI_LETTERS = 'TRWAGMYFPDXBNJZSQVHLCKE';
const NIE_PREFIX: Readonly<Record<string, string>> = { X: '0', Y: '1', Z: '2' };
const CIF_LETTERS = 'JABCDEFGHI';
const CIF_LETTER_ONLY = 'KPQRSNW';
const CIF_DIGIT_ONLY = 'ABEH';
const IBAN_MIN = 15;
const IBAN_MAX = 34;
const IBAN_ES_LENGTH = 24;
/** 'A'.charCodeAt(0) - 10, so 'A' becomes 10. */
const LETTER_OFFSET = 55;

/** Removes spaces, dots and dashes, and upper-cases, so typed or pasted ids compare equal. */
export function normalizeId(value: string): string {
  return value.replace(/[\s.-]/g, '').toUpperCase();
}

function dniLetterOk(digits: string, letter: string): boolean {
  return DNI_LETTERS[Number(digits) % 23] === letter;
}

/** CIF control digit: odd positions (1-based) are doubled and their digits summed, even ones added. */
function cifControlDigit(body: string): number {
  let sum = 0;
  [...body].forEach((ch, index) => {
    const n = Number(ch);
    if (index % 2 === 1) {
      sum += n;
      return;
    }
    const doubled = n * 2;
    sum += Math.floor(doubled / 10) + (doubled % 10);
  });
  return (10 - (sum % 10)) % 10;
}

function cifOk(id: string): boolean {
  const first = id[0] as string;
  const digit = cifControlDigit(id.slice(1, 8));
  const control = id[8];
  if (CIF_LETTER_ONLY.includes(first)) return control === CIF_LETTERS[digit];
  if (CIF_DIGIT_ONLY.includes(first)) return control === String(digit);
  return control === String(digit) || control === CIF_LETTERS[digit];
}

/**
 * True for a valid Spanish tax id: a person's DNI (8 digits + letter), a foreigner's NIE
 * (X, Y or Z + 7 digits + letter) or a company's CIF (organisation letter + 7 digits + control).
 * Spaces, dots, dashes and lowercase letters are ignored.
 */
export function isSpanishTaxId(value: string): boolean {
  const id = normalizeId(value);
  if (/^\d{8}[A-Z]$/.test(id)) return dniLetterOk(id.slice(0, 8), id[8] as string);
  if (/^[XYZ]\d{7}[A-Z]$/.test(id)) {
    return dniLetterOk((NIE_PREFIX[id[0] as string] as string) + id.slice(1, 8), id[8] as string);
  }
  if (/^[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J]$/.test(id)) return cifOk(id);
  return false;
}

/** Remainder of a long digit string modulo 97, a few digits at a time to stay a safe integer. */
function mod97(digits: string): number {
  let rest = 0;
  for (let i = 0; i < digits.length; i += 7) rest = Number(String(rest) + digits.slice(i, i + 7)) % 97;
  return rest;
}

/**
 * True for a valid IBAN of any country (ISO 13616 mod-97 check). Length must be 15 to 34;
 * a Spanish IBAN must be 24 characters. Spaces, dots, dashes and lowercase are ignored.
 */
export function isIban(value: string): boolean {
  const iban = normalizeId(value);
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(iban) || iban.length < IBAN_MIN || iban.length > IBAN_MAX) return false;
  if (iban.startsWith('ES') && iban.length !== IBAN_ES_LENGTH) return false;
  const moved = iban.slice(4) + iban.slice(0, 4);
  const digits = [...moved].map((c) => (/\d/.test(c) ? c : String(c.charCodeAt(0) - LETTER_OFFSET))).join('');
  return mod97(digits) === 1;
}

/** Prints an IBAN in groups of four, as on a bank statement: "ES91 2100 0418 4502 0005 1332". */
export function formatIban(value: string): string {
  return normalizeId(value)
    .replace(/(.{4})/g, '$1 ')
    .trim();
}
