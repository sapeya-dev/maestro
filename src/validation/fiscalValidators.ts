import type { FieldValidator } from './types';
import { isIban, isSpanishTaxId } from './fiscal';

/**
 * Validates a Spanish tax id (DNI, NIE or CIF) including its control character (#112).
 * Empty values pass; combine with `required`.
 */
export function spanishTaxId(message = 'Enter a valid NIF, NIE or CIF'): FieldValidator<string> {
  return (value) => (value.trim().length > 0 && !isSpanishTaxId(value) ? message : undefined);
}

/**
 * Validates an IBAN of any country with the ISO 13616 mod-97 check (#112).
 * Empty values pass; combine with `required`.
 */
export function iban(message = 'Enter a valid IBAN'): FieldValidator<string> {
  return (value) => (value.trim().length > 0 && !isIban(value) ? message : undefined);
}
