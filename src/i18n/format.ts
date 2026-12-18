/** Values interpolated into a message template. */
export type MessageValues = Readonly<Record<string, string | number>>;

function parsePluralCases(body: string): Map<string, string> {
  const cases = new Map<string, string>();
  let index = 0;
  while (index < body.length) {
    while (index < body.length && body[index] === ' ') index += 1;
    const keyStart = index;
    while (index < body.length && body[index] !== '{' && body[index] !== ' ') index += 1;
    const key = body.slice(keyStart, index).trim();
    while (index < body.length && body[index] === ' ') index += 1;
    if (!key || body[index] !== '{') break;
    index += 1;
    let depth = 1;
    const textStart = index;
    while (index < body.length && depth > 0) {
      if (body[index] === '{') depth += 1;
      else if (body[index] === '}') depth -= 1;
      index += 1;
    }
    cases.set(key, body.slice(textStart, index - 1));
  }
  return cases;
}

function resolvePlural(name: string, body: string, values: MessageValues, locale: string): string {
  const raw = values[name];
  const numeric = typeof raw === 'number' ? raw : Number(raw ?? 0);
  const cases = parsePluralCases(body);
  const exactKey = `=${numeric}`;
  const category = new Intl.PluralRules(locale).select(numeric);
  const chosen = cases.get(exactKey) ?? cases.get(category) ?? cases.get('other') ?? '';
  const formatted = new Intl.NumberFormat(locale).format(numeric);
  return chosen.replace(/#/g, formatted);
}

/**
 * Formats an ICU-like message string with named placeholders (`{name}`) and
 * `{count, plural, one {...} other {...}}` blocks using `Intl.PluralRules`.
 */
export function formatMessage(
  template: string,
  values?: MessageValues,
  locale = 'en',
): string {
  if (!values) return template;

  let output = '';
  let index = 0;
  while (index < template.length) {
    if (template[index] !== '{') {
      output += template[index];
      index += 1;
      continue;
    }
    let depth = 1;
    const start = index + 1;
    index += 1;
    while (index < template.length && depth > 0) {
      if (template[index] === '{') depth += 1;
      else if (template[index] === '}') depth -= 1;
      index += 1;
    }
    const expr = template.slice(start, index - 1);
    const pluralMatch = /^(\w+)\s*,\s*plural\s*,\s*([\s\S]+)$/.exec(expr);
    if (pluralMatch) {
      output += resolvePlural(pluralMatch[1], pluralMatch[2], values, locale);
      continue;
    }
    const key = expr.trim();
    const value = values[key];
    output += value !== undefined ? String(value) : `{${expr}}`;
  }
  return output;
}
