import { createContext, useCallback, useContext, useRef, useState } from 'react';

// Everything the menus, Dock, Siri and windows share. App.jsx provides it.
export const Desktop = createContext(null);
export const useDesktop = () => useContext(Desktop);

// State whose latest value can also be read from timers, players and animations.
export function useLive(initial) {
  const [value, render] = useState(initial);
  const live = useRef(value);
  const set = useCallback((next) => {
    live.current = typeof next === 'function' ? next(live.current) : { ...live.current, ...next };
    render(live.current);
  }, []);
  return [value, set, live];
}

export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const small = matchMedia('(max-width: 760px), (pointer: coarse) and (max-height: 500px)');
export const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
export const openUrl = (url) => window.open(url, '_blank', 'noopener');
