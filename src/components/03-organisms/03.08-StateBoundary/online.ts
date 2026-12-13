import { useEffect, useState } from 'react';

/** Browser online flag. Starts online so the server markup matches the first client paint. */
export function useOnline() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const mark = (next: boolean) => () => setOnline(next);
    const on = mark(true);
    const off = mark(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return online;
}
