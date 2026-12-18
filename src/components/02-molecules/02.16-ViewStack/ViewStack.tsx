import {
  Children,
  isValidElement,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './ViewStack.css';

export interface ViewProps extends ComponentProps<'section'> {
  /** Unique id inside the stack; ViewStack.active points at it. */
  id: string;
  children?: ReactNode;
}

/** One page of a ViewStack. Rendered only while active or leaving. */
export function View({ className, ...rest }: ViewProps) {
  return <section {...rest} className={cx('m-view', className)} />;
}

export interface ViewStackProps extends Omit<ComponentProps<'div'>, 'ref'>, Omit<DataApi, 'tone'> {
  /** Id of the View to show. */
  active: string;
  /** forward slides the new page in from the inline end, back from the start (mirrors in RTL). */
  direction?: 'forward' | 'back';
  ref?: Ref<HTMLDivElement>;
}

/**
 * ViewStack · side-by-side page transition (transitions inventory: page forward / back).
 * Both pages slide together on the Sidebar expand timing; the leaving page is inert and hidden
 * from assistive tech, and is unmounted when its animation ends.
 */
export function ViewStack({
  active,
  direction = 'forward',
  size,
  density,
  motion,
  className,
  children,
  ref,
  ...rest
}: ViewStackProps) {
  const [last, setLast] = useState(active);
  const [leaving, setLeaving] = useState<string | null>(null);
  const [moved, setMoved] = useState(false);
  if (active !== last) {
    setLeaving(last);
    setMoved(true);
    setLast(active);
  }
  const views = Children.toArray(children).filter((c): c is ReactElement<ViewProps> => isValidElement(c));
  return (
    <div
      {...rest}
      ref={ref}
      className={cx('m-viewstack', className)}
      {...dataApi({ size, density, motion })}
      data-direction={direction}
    >
      {views.map((v) => {
        const id = v.props.id;
        if (id !== active && id !== leaving) return null;
        const out = id === leaving && id !== active;
        return (
          <div
            key={id}
            className="m-viewstack-pane"
            data-state={out ? 'out' : moved ? 'in' : undefined}
            inert={out || undefined}
            aria-hidden={out || undefined}
            onAnimationEnd={
              out
                ? (e) => {
                    if (e.target === e.currentTarget) setLeaving(null);
                  }
                : undefined
            }
          >
            {v}
          </div>
        );
      })}
    </div>
  );
}
