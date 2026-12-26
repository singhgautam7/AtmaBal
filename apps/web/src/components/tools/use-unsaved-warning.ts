'use client';

import { useEffect } from 'react';

/** Asks before closing while there is typed text that was not copied or printed. */
export function useUnsavedWarning(dirty: boolean, saved: () => void) {
  useEffect(() => {
    window.addEventListener('beforeprint', saved);
    return () => window.removeEventListener('beforeprint', saved);
  }, [saved]);

  useEffect(() => {
    if (!dirty) return;
    window.onbeforeunload = (e) => e.preventDefault();
    return () => {
      window.onbeforeunload = null;
    };
  }, [dirty]);
}
