/**
 * Ley de Postel (guidelines §18): aceptar de todo al escribir, guardar un solo formato.
 * Pásalas a <Input normalize={...} />; se aplican al salir del campo.
 */

export const collapseSpaces = (raw: string): string => raw.replace(/\s+/g, ' ').trim();

export const digitsOnly = (raw: string): string => raw.replace(/\D+/g, '');

/** "(613) 555-0199", "613.555 0199", "+1 613 555 0199" → "+16135550199" · "6135550199" */
export const phone = (raw: string): string => (raw.trim().startsWith('+') ? '+' : '') + digitsOnly(raw);

/** " Ana@Correo.ES " → "ana@correo.es" */
export const email = (raw: string): string => raw.replace(/\s+/g, '').toLowerCase();
