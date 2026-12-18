export interface ComboOption {
  value: string;
  label: string;
  group?: string;
}

export function filterOptions(options: ComboOption[], query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return options;
  return options.filter(
    (option) => option.label.toLowerCase().includes(needle) || option.value.toLowerCase().includes(needle),
  );
}

export function grouped(options: ComboOption[]) {
  const order: string[] = [];
  const buckets = new Map<string, ComboOption[]>();
  for (const option of options) {
    const key = option.group ?? '';
    if (!buckets.has(key)) {
      buckets.set(key, []);
      order.push(key);
    }
    buckets.get(key)!.push(option);
  }
  return order.map((key) => ({ group: key, options: buckets.get(key)! }));
}
