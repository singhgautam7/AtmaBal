'use client';

import { useEffect } from 'react';

/** Registers the offline service worker for the language in the address. */
export function SwRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    // The build id in the URL makes every deploy install a fresh worker.
    const v = process.env.NEXT_PUBLIC_SW_VERSION || '1';
    const lang = window.location.pathname.split('/')[1] || 'en';
    const register = () => navigator.serviceWorker.register(`/sw.js?v=${v}&lang=${lang}`).catch(() => {});
    if (document.readyState === 'complete') register();
    else {
      window.addEventListener('load', register);
      return () => window.removeEventListener('load', register);
    }
  }, []);
  return null;
}
