/** True when this key was dismissed in this browser. Safe during SSR. */
export function wasDismissed(key: string): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    return localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

export function rememberDismissed(key: string | undefined) {
  if (!key || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(key, '1');
  } catch {
    /* private mode */
  }
}
