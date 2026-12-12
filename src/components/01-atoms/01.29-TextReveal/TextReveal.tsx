import type { ComponentProps, CSSProperties, ReactNode, Ref } from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './TextReveal.css';

export interface TextRevealProps extends Omit<ComponentProps<'span'>, 'ref' | 'children'>, Omit<DataApi, 'tone'> {
  /** Each line rises from its own mask, top to bottom with the expand stagger. Re-key to replay. */
  lines: ReactNode[];
  ref?: Ref<HTMLSpanElement>;
}

/** TextReveal · lines rise with an offset stagger (transitions inventory: texts reveal). */
export function TextReveal({ lines, size, density, motion, className, ref, ...rest }: TextRevealProps) {
  return (
    <span {...rest} ref={ref} className={cx('m-reveal', className)} {...dataApi({ size, density, motion })}>
      {lines.map((line, i) => (
        <span key={i} className="m-reveal-line" style={{ '--i': i } as CSSProperties}>
          <span className="m-reveal-inner">{line}</span>
        </span>
      ))}
    </span>
  );
}
