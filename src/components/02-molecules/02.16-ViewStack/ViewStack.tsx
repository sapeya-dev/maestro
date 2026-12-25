import {
  Children,
  isValidElement,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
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
  const root = useRef<HTMLDivElement>(null);
  // Whether focus is (or was, until it moved somewhere else) inside the stack.
  const focusInside = useRef(false);
  const shownActive = useRef(active);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const onFocusIn = () => {
      focusInside.current = true;
    };
    const onFocusOut = (event: FocusEvent) => {
      const next = event.relatedTarget as Node | null;
      // A null target means the focused element was removed or made inert, not that focus moved away.
      if (next && !el.contains(next)) focusInside.current = false;
    };
    el.addEventListener('focusin', onFocusIn);
    el.addEventListener('focusout', onFocusOut);
    return () => {
      el.removeEventListener('focusin', onFocusIn);
      el.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  // The leaving view becomes inert, so focus inside it drops to <body>. Move it into the new
  // active view instead, unless focus has gone somewhere else on the page (#220).
  useLayoutEffect(() => {
    if (shownActive.current === active) return;
    shownActive.current = active;
    const el = root.current;
    if (!el || !focusInside.current) return;
    const current = document.activeElement;
    const lost = !current || current === document.body || Boolean(current.closest('[inert]'));
    if (!lost) return;
    const pane = [...el.querySelectorAll<HTMLElement>(':scope > .m-viewstack-pane')].find(
      (candidate) => candidate.dataset.state !== 'out',
    );
    if (!pane) return;
    const focusable = pane.querySelector<HTMLElement>(
      'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
    );
    if (focusable) {
      focusable.focus();
      return;
    }
    if (!pane.hasAttribute('tabindex')) pane.setAttribute('tabindex', '-1');
    pane.focus();
  }, [active]);
  if (active !== last) {
    setLeaving(last);
    setMoved(true);
    setLast(active);
  }
  const views = Children.toArray(children).filter((c): c is ReactElement<ViewProps> => isValidElement(c));
  return (
    <div
      {...rest}
      ref={mergeRefs(ref, root)}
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
