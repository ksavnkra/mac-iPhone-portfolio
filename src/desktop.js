import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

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

// The banner at the top: one at a time, for five seconds.
export function useNotice() {
  const [notice, setNotice] = useState(null);
  const timer = useRef(0);
  const notify = (image, title, text, target) => {
    clearTimeout(timer.current);
    setNotice({ image, title, text, target, key: Date.now() });
    timer.current = setTimeout(() => setNotice(null), 5000);
  };
  return [notice, setNotice, notify];
}

// The Bat-Signal. While it is on, the next click or key only turns it off.
export function useSignal() {
  const [signal, setSignal] = useState(false);
  useEffect(() => {
    if (!signal) return;
    const back = (e) => { e.preventDefault(); e.stopPropagation(); setSignal(false); };
    // The click that opened it must not also close it.
    const timer = setTimeout(() => { addEventListener('click', back, true); addEventListener('keydown', back, true); }, 50);
    return () => { clearTimeout(timer); removeEventListener('click', back, true); removeEventListener('keydown', back, true); };
  }, [signal]);
  return [signal, setSignal];
}

export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const small = matchMedia('(max-width: 760px), (pointer: coarse) and (max-height: 500px)');
export const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
export const openUrl = (url) => window.open(url, '_blank', 'noopener');
