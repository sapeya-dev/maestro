import { describe, expect, it } from 'vitest';
import { formatIban, iban, isIban, isSpanishTaxId, normalizeId, spanishTaxId } from './index';

const ctx = { signal: new AbortController().signal };

describe('Spanish tax ids and IBAN (#112)', () => {
  it('normalizes spaces, dots, dashes and case', () => {
    expect(normalizeId(' es91-2100.0418 4502 ')).toBe('ES91210004184502');
  });

  it('accepts a valid DNI, NIE and CIF', () => {
    expect(isSpanishTaxId('12345678Z')).toBe(true);
    expect(isSpanishTaxId('X1234567L')).toBe(true);
    expect(isSpanishTaxId('B-12345674')).toBe(true);
    expect(isSpanishTaxId('Q2826000H')).toBe(true);
    expect(isSpanishTaxId('12345678-z')).toBe(true);
  });

  it('checks NIE prefixes Y and Z', () => {
    // Y1234567X: 11234567 % 23 = 10 -> X. Z1234567R: 21234567 % 23 = 19 -> R.
    expect(isSpanishTaxId('Y1234567X')).toBe(true);
    expect(isSpanishTaxId('Z1234567R')).toBe(true);
    expect(isSpanishTaxId('Y1234567Z')).toBe(false);
  });

  it('honours CIF control rules per organisation letter', () => {
    // Body 1234567 -> control digit 4, letter D.
    expect(isSpanishTaxId('A12345674')).toBe(true); // A requires a digit
    expect(isSpanishTaxId('A1234567D')).toBe(false);
    expect(isSpanishTaxId('P1234567D')).toBe(true); // P requires a letter
    expect(isSpanishTaxId('P12345674')).toBe(false);
    expect(isSpanishTaxId('C1234567D')).toBe(true); // C accepts either
    expect(isSpanishTaxId('C12345674')).toBe(true);
  });

  it('rejects a wrong control character or shape', () => {
    expect(isSpanishTaxId('12345678A')).toBe(false);
    expect(isSpanishTaxId('B12345675')).toBe(false);
    expect(isSpanishTaxId('I12345674')).toBe(false);
    expect(isSpanishTaxId('hello')).toBe(false);
    expect(isSpanishTaxId('')).toBe(false);
  });

  it('accepts valid IBANs of any country with or without spaces', () => {
    expect(isIban('ES91 2100 0418 4502 0005 1332')).toBe(true);
    expect(isIban('DE89370400440532013000')).toBe(true);
    expect(isIban('GB82 WEST 1234 5698 7654 32')).toBe(true);
    expect(isIban('fr7630006000011234567890189')).toBe(true);
  });

  it('rejects a bad check, a short Spanish IBAN or an impossible length', () => {
    expect(isIban('ES9121000418450200051333')).toBe(false);
    expect(isIban('ES912100041845020005133')).toBe(false);
    expect(isIban('DE89370400440532013001')).toBe(false);
    expect(isIban('ES91')).toBe(false);
    expect(isIban('')).toBe(false);
  });

  it('prints IBANs in groups of four', () => {
    expect(formatIban('es9121000418450200051332')).toBe('ES91 2100 0418 4502 0005 1332');
  });

  it('field validators skip empty values and return the message for invalid ones', async () => {
    expect(await spanishTaxId()('12345678Z', ctx)).toBeUndefined();
    expect(await spanishTaxId()('   ', ctx)).toBeUndefined();
    expect(await spanishTaxId('NIF no válido')('12345678A', ctx)).toBe('NIF no válido');
    expect(await iban()('ES91 2100 0418 4502 0005 1332', ctx)).toBeUndefined();
    expect(await iban()('', ctx)).toBeUndefined();
    expect(await iban('IBAN no válido')('ES9121000418450200051333', ctx)).toBe('IBAN no válido');
  });
});
