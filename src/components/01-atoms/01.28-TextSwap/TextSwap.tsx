import { useState, type ComponentProps, type Ref } from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './TextSwap.css';

export interface TextSwapProps extends Omit<ComponentProps<'span'>, 'ref' | 'children'>, Omit<DataApi, 'tone'> {
  /** The current text; changing it blurs the old one out and the new one in. */
  value: string;
  /** Announce changes politely (status text such as "Guardando…" → "Guardado"). */
  live?: boolean;
  ref?: Ref<HTMLSpanElement>;
}

interface Layer {
  id: number;
  text: string;
  out: boolean;
}

/** TextSwap · state text crossfades with a short rise and blur (transitions inventory: text states swap). */
export function TextSwap({ value, live = false, size, density, motion, className, ref, ...rest }: TextSwapProps) {
  const [layers, setLayers] = useState<Layer[]>([{ id: 0, text: value, out: false }]);
  const [last, setLast] = useState(value);
  if (value !== last) {
    setLast(value);
    setLayers((ls) => [
      ...ls.filter((l) => !l.out).map((l) => ({ ...l, out: true })),
      { id: ls[ls.length - 1].id + 1, text: value, out: false },
    ]);
  }
  const drop = (id: number) => setLayers((ls) => ls.filter((l) => !(l.out && l.id === id)));
  return (
    <span
      {...rest}
      ref={ref}
      className={cx('m-swap', className)}
      {...dataApi({ size, density, motion })}
      aria-live={live ? 'polite' : rest['aria-live']}
    >
      {layers.map((l) => (
        <span
          key={l.id}
          className="m-swap-layer"
          data-out={l.out || undefined}
          aria-hidden={l.out || undefined}
          onAnimationEnd={l.out ? () => drop(l.id) : undefined}
        >
          {l.text}
        </span>
      ))}
    </span>
  );
}
