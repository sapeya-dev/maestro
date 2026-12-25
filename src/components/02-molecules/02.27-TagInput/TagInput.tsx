import { useLayoutEffect, useRef, useState, type KeyboardEvent, type Ref } from 'react';
import { useControllableState } from '../../../hooks/useControllableState';
import { useFormReset } from '../../../hooks/useFormReset';
import { dataApi, type DataApi } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { isRtl } from '../../../utils/direction';
import { Chip } from '../../01-atoms/01.12-Chip/Chip';
import { filterOptions, type ComboOption } from '../02.26-Combobox/options';
import './TagInput.css';

export interface TagInputProps extends Pick<DataApi, 'size' | 'density' | 'motion'> {
  label: string;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  suggestions?: ComboOption[];
  max?: number;
  /** Return a message to reject the tag. */
  validate?: (tag: string) => string | undefined;
  placeholder?: string;
  /** Disables typing and removing tags (#114). */
  disabled?: boolean;
  /** Submits each tag with a native form through hidden inputs (#114). */
  name?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Tag input (D2). Enter or a comma adds a chip. Backspace removes the last.
 * Paste splits on commas and new lines. A duplicate is rejected and the existing
 * chip is marked. Suggestions reuse the combobox filter. Use it for free-form
 * values such as emails. Do not use it when the list is fixed (that is a combobox).
 */
export function TagInput({
  label,
  value,
  defaultValue = [],
  onValueChange,
  suggestions = [],
  max,
  validate,
  placeholder: placeholderProp,
  disabled = false,
  name,
  size,
  density,
  motion = 'subtle',
  className,
  ref,
}: TagInputProps) {
  const { t } = useLocale();
  const placeholder = placeholderProp ?? t('common.add');
  const [tags, setTags] = useControllableState(value, defaultValue, onValueChange);
  const [text, setText] = useState('');
  const [notice, setNotice] = useState('');
  const [duplicate, setDuplicate] = useState('');
  const chips = useRef<Array<HTMLButtonElement | null>>([]);
  const root = useRef<HTMLDivElement>(null);
  // Native form reset returns to defaultValue when uncontrolled and drops pending text (#131).
  useFormReset(root, () => {
    if (value === undefined) setTags(defaultValue);
    setText('');
    setNotice('');
    setDuplicate('');
  });
  const input = useRef<HTMLInputElement>(null);
  // Index of the tag removed with its remove button; focus moves on after the render (#158).
  const removedAt = useRef<number | null>(null);
  useLayoutEffect(() => {
    const index = removedAt.current;
    if (index == null) return;
    removedAt.current = null;
    // Refs of removed chips may linger as null or detached nodes: keep only connected ones.
    const live = chips.current.filter((chip) => chip?.isConnected);
    // The following tag now sits at the same index; otherwise take the preceding one, else the input.
    const target = live.length === 0 ? input.current : (live[Math.min(index, live.length - 1)] ?? input.current);
    target?.focus();
  });
  const matches = filterOptions(suggestions, text).slice(0, 6);
  const commit = (parts: string[]) => {
    if (disabled) return false;
    const result = foldTags(tags, parts, t, max, validate);
    if (result.tags !== tags) setTags(result.tags);
    setNotice(result.notice);
    setDuplicate(result.duplicate);
    return result.added;
  };
  const onKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      if (commit([text])) setText('');
    }
    if (event.key === 'Backspace' && text === '' && tags.length) setTags(tags.slice(0, -1));
    const towardChips = isRtl(event.currentTarget) ? 'ArrowRight' : 'ArrowLeft';
    if (event.key === towardChips && text === '' && tags.length) chips.current[tags.length - 1]?.focus();
  };
  return (
    <div
      ref={mergeRefs(ref, root)}
      className={cx('m-tags', className)}
      data-disabled={disabled || undefined}
      {...dataApi({ size, density, motion })}
    >
      <span className="m-tags-label">{label}</span>
      {name && tags.map((tag) => <input key={tag} type="hidden" name={name} value={tag} disabled={disabled} />)}
      <div className="m-tags-box">
        {tags.map((tag, index) => (
          <Chip
            key={tag}
            data-duplicate={duplicate.toLowerCase() === tag.toLowerCase() || undefined}
            disabled={disabled}
            onRemove={() => {
              removedAt.current = index;
              setTags(tags.filter((item) => item !== tag));
            }}
            removeLabel={t('common.removeItem', { item: tag })}
          >
            <button
              type="button"
              className="m-tags-jump"
              disabled={disabled}
              ref={(node) => {
                chips.current[index] = node;
              }}
              onKeyDown={(event) => jump(event, index, chips.current, input.current)}
            >
              {tag}
            </button>
          </Chip>
        ))}
        <input
          ref={input}
          className="m-tags-input"
          aria-label={label}
          placeholder={placeholder}
          value={text}
          disabled={disabled}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={onKey}
          onBlur={() => {
            // Text typed but not confirmed with Enter is still a tag: keep it on blur,
            // which also runs before a submit button click (#127).
            if (text.trim() && commit([text])) setText('');
          }}
          onPaste={(event) => {
            event.preventDefault();
            commit(event.clipboardData.getData('text').split(/[,;\n]/));
            setText('');
          }}
        />
      </div>
      <p className="m-tags-notice" role={notice ? 'alert' : undefined}>
        {notice}
      </p>
      {matches.length > 0 && text && (
        <ul className="m-tags-suggest" role="listbox" aria-label={label}>
          {matches.map((option) => (
            <li
              key={option.value}
              role="option"
              aria-selected={false}
              onMouseDown={(event) => {
                event.preventDefault();
                if (commit([option.label])) setText('');
              }}
            >
              {option.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function foldTags(
  tags: string[],
  parts: string[],
  t: ReturnType<typeof useLocale>['t'],
  max: number | undefined,
  validate?: (tag: string) => string | undefined,
) {
  let next = tags;
  let notice = '';
  let duplicate = '';
  let added = false;
  for (const raw of parts) {
    const tag = raw.trim();
    if (!tag) continue;
    if (next.some((item) => item.toLowerCase() === tag.toLowerCase())) {
      notice = t('tagInput.duplicate', { tag });
      duplicate = tag;
      continue;
    }
    if (max != null && next.length >= max) {
      notice = t('tagInput.max', { max });
      continue;
    }
    const problem = validate?.(tag);
    if (problem) {
      notice = problem;
      continue;
    }
    next = [...next, tag];
    notice = '';
    duplicate = '';
    added = true;
  }
  return { tags: next, notice, duplicate, added };
}

function jump(
  event: KeyboardEvent<HTMLButtonElement>,
  index: number,
  chips: Array<HTMLButtonElement | null>,
  input: HTMLInputElement | null,
) {
  const rtl = isRtl(event.currentTarget);
  if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) chips[index - 1]?.focus();
  if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) (chips[index + 1] ?? input)?.focus();
}
