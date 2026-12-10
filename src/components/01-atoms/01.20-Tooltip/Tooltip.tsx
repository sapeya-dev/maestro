import { cloneElement, useCallback, useEffect, useId, useRef, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { cssTime } from '../../../hooks/cssTime';
import { cx } from '../../../utils/cx';
import './Tooltip.css';

/** Momento en que se cerró el último tooltip (compartido por todos → "skip delay"). */
let lastClosedAt = Number.NEGATIVE_INFINITY;

export interface TooltipProps {
  content: ReactNode;
  /** Un único elemento enfocable (botón, enlace…). */
  children: ReactElement<{ 'aria-describedby'?: string }>;
  placement?: 'top' | 'bottom';
  /** false si el hijo ya tiene el mismo texto como aria-label (evita que se lea dos veces). */
  describe?: boolean;
  className?: string;
}

/**
 * Hover delay (§6): el primer tooltip espera --delay-tooltip (600 ms); los siguientes
 * abren al instante si el cursor salta entre vecinos antes de --delay-tooltip-skip (300 ms).
 * Cierra al salir sin espera, con Escape, y también aparece al enfocar con teclado.
 * Los táctiles no tienen hover: NUNCA pongas aquí información que solo exista aquí.
 */
export function Tooltip({ content, children, placement = 'top', describe = true, className }: TooltipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const isOpen = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  const show = useCallback((immediate: boolean) => {
    window.clearTimeout(timer.current);
    const recent = performance.now() - lastClosedAt < cssTime('--delay-tooltip-skip', 300);
    const wait = immediate || recent ? 0 : cssTime('--delay-tooltip', 600);
    timer.current = window.setTimeout(() => {
      isOpen.current = true;
      setOpen(true);
    }, wait);
  }, []);

  const hide = useCallback(() => {
    window.clearTimeout(timer.current);
    if (isOpen.current) lastClosedAt = performance.now();
    isOpen.current = false;
    setOpen(false);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <span
      className={cx('tooltip-anchor', className)}
      onPointerEnter={(event) => event.pointerType !== 'touch' && show(false)}
      onPointerLeave={hide}
      onFocus={(event) => (event.target as HTMLElement).matches(':focus-visible') && show(true)}
      onBlur={hide}
      onKeyDown={(event) => event.key === 'Escape' && hide()}
    >
      {describe ? cloneElement(children, { 'aria-describedby': id }) : children}
      <span role="tooltip" id={id} className="tooltip" data-placement={placement} data-open={open || undefined}>
        {content}
      </span>
    </span>
  );
}
