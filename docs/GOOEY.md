# Gooey Molecules v1 Public API (#63)

Maestro ships three stabilized gooey molecules exported from `@morse/maestro` and `@morse/maestro/molecules`:

- **`GooeyActions`**: radial/linear budding action menu (`label`, `actions`, `direction`, `open` / `defaultOpen` / `onOpenChange`).
- **`GooeyMorph`**: radiogroup selector with a liquid drop indicator (`label`, `options`, `value` / `defaultValue` / `onValueChange`).
- **`GooeySearch`**: expandable search pill budding from an icon button (`label`, `value` / `defaultValue`, `expanded` / `defaultExpanded`, `onSearch`, `fieldWidth`).

## Motion & Fallback Contract

- The SVG `feColorMatrix` goo filter mounts **only while animating** and unmounts cleanly at rest so text stays crisp.
- Under `prefers-reduced-motion: reduce` or `data-motion="none"`, the goo filter never mounts and state transitions snap immediately while preserving full keyboard, focus and `Escape` behaviour.
- Fluid timing uses `--dur-fluid` (`432ms`) and `m-fluid` easing (`0.45, 0, 0.25, 1`).

## Performance Budget

- Keep at most one active goo filter animating per viewport region at a time.
- Filter regions are tightly scoped to the component bounds (never full-viewport).
