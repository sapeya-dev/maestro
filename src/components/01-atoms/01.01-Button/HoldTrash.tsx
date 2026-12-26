import { useId } from 'react';

/** Trash that fills with the hold progress (E3): the fill reads the same --hold variable. */
export function HoldTrash() {
  const clip = useId();
  return (
    <svg
      className="m-icon m-btn-icon m-btn-trash"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <clipPath id={clip}>
          <path d="M6 7h12l-1 13a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1z" />
        </clipPath>
      </defs>
      <rect className="m-btn-trash-fill" x="5" y="6" width="14" height="16" clipPath={`url(#${clip})`} />
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13M9 7V4h6v3" />
    </svg>
  );
}
