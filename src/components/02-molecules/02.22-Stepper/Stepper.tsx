import type { ComponentProps, Ref } from 'react';
import { useControllableState } from '../../../hooks/useControllableState';
import { dataApi, type DataApi } from '../../../styles/types';
import { useLocale, type MessageKey } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { Icon } from '../../01-atoms/01.22-Icon/Icon';
import './Stepper.css';

export interface StepItem {
  id: string;
  label: string;
  description?: string;
  /** This step failed. Icon plus the word "Error", not colour alone. */
  error?: boolean;
}

type StepState = 'done' | 'current' | 'remaining' | 'error';

const STATE_KEY: Record<StepState, MessageKey> = {
  done: 'common.done',
  current: 'stepper.current',
  remaining: 'stepper.remaining',
  error: 'common.error',
};

export interface StepperProps
  extends Omit<ComponentProps<'ol'>, 'ref'>, Pick<DataApi, 'tone' | 'size' | 'density' | 'motion'> {
  steps: StepItem[];
  /** Current step. Omitted: the second step, so the first is already done (V7). */
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  orientation?: 'horizontal' | 'vertical';
  /** Future steps cannot be chosen. Going back still can. */
  linear?: boolean;
  /** Off: the steps are text, not buttons. */
  clickable?: boolean;
  label?: string;
  ref?: Ref<HTMLOListElement>;
}

/**
 * Stepper (D2, V7, C4.10). Done, current and remaining, each with an icon and a word.
 * Use for a flow longer than one screen. Do not use for a page trail (breadcrumbs) or a
 * percent bar. Starts with endowed progress. Motion is subtle: the connector scales on
 * transform only. Hover, press and focus live on the step button.
 */
export function Stepper({
  steps,
  value,
  defaultValue,
  onValueChange,
  orientation = 'horizontal',
  linear = false,
  clickable = true,
  label: labelProp,
  tone = 'accent',
  size,
  density,
  motion = 'subtle',
  className,
  ref,
  ...rest
}: StepperProps) {
  const { t } = useLocale();
  const label = labelProp ?? t('stepper.label');
  const endowed = steps.length > 1 ? steps[1].id : steps[0]?.id;
  const [currentId, setCurrentId] = useControllableState(value, defaultValue ?? endowed, onValueChange);
  const currentIndex = Math.max(
    0,
    steps.findIndex((step) => step.id === currentId),
  );
  if (steps.length === 0) return null;
  return (
    <ol
      {...rest}
      ref={ref}
      aria-label={label}
      className={cx('m-stepper', className)}
      data-orientation={orientation}
      {...dataApi({ tone, size, density, motion })}
    >
      {steps.map((step, index) => (
        <StepRow
          key={step.id}
          step={step}
          index={index}
          last={index === steps.length - 1}
          state={stateOf(index, currentIndex, step.error)}
          clickable={clickable}
          blocked={linear && index > currentIndex}
          onPick={() => setCurrentId(step.id)}
        />
      ))}
    </ol>
  );
}

function stateOf(index: number, current: number, error?: boolean): StepState {
  if (error && index === current) return 'error';
  if (index < current) return 'done';
  if (index === current) return 'current';
  return 'remaining';
}

function StepRow({
  step,
  index,
  last,
  state,
  clickable,
  blocked,
  onPick,
}: {
  step: StepItem;
  index: number;
  last: boolean;
  state: StepState;
  clickable: boolean;
  blocked: boolean;
  onPick: () => void;
}) {
  const { t } = useLocale();
  const body = (
    <>
      <Mark index={index} state={state} />
      <span className="m-stepper-copy">
        <span className="m-stepper-label">{step.label}</span>
        {step.description != null && <span className="m-stepper-desc">{step.description}</span>}
        <span className="m-sr-only">{t(STATE_KEY[state])}</span>
      </span>
    </>
  );
  return (
    <li className="m-stepper-step" data-state={state}>
      {clickable ? (
        <button
          type="button"
          className="m-stepper-hit m-focus"
          aria-current={state === 'current' || state === 'error' ? 'step' : undefined}
          aria-disabled={blocked || undefined}
          onClick={() => {
            if (!blocked) onPick();
          }}
        >
          {body}
        </button>
      ) : (
        <div className="m-stepper-hit" aria-current={state === 'current' || state === 'error' ? 'step' : undefined}>
          {body}
        </div>
      )}
      {!last && (
        <span className="m-stepper-track" aria-hidden="true">
          <span className="m-stepper-fill" />
        </span>
      )}
    </li>
  );
}

function Mark({ index, state }: { index: number; state: StepState }) {
  return (
    <span className="m-stepper-mark" aria-hidden="true">
      {state === 'done' && <Icon name="check" size="sm" />}
      {state === 'error' && <Icon name="circle-x" size="sm" />}
      {state !== 'done' && state !== 'error' && <span>{index + 1}</span>}
    </span>
  );
}
