import { Children, cloneElement, isValidElement, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { cx } from './cx';
import { mergeRefs } from './mergeRefs';

type AnyProps = Record<string, unknown> & { className?: string; style?: object; ref?: Ref<unknown> };

/**
 * asChild support (B7): renders the single child element and merges our props into it
 * (class names joined, handlers chained, refs merged), so a router link can look like a Button.
 */
export function Slot({
  children,
  ref,
  ...props
}: HTMLAttributes<HTMLElement> & { children?: ReactNode; ref?: Ref<HTMLElement> }) {
  const child = Children.only(children);
  if (!isValidElement<AnyProps>(child)) return null;
  const childProps = child.props;
  const merged: AnyProps = { ...props, ...childProps };
  for (const key of Object.keys(props)) {
    const ours = (props as AnyProps)[key];
    const theirs = childProps[key];
    if (/^on[A-Z]/.test(key) && typeof ours === 'function' && typeof theirs === 'function') {
      merged[key] = (...args: unknown[]) => {
        (theirs as (...a: unknown[]) => void)(...args);
        (ours as (...a: unknown[]) => void)(...args);
      };
    }
  }
  merged.className = cx(props.className, childProps.className);
  merged.style = { ...(props.style ?? {}), ...(childProps.style ?? {}) };
  merged.ref = mergeRefs(ref as Ref<unknown>, childProps.ref as Ref<unknown>);
  return cloneElement(child, merged);
}
