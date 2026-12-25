import { useLayoutEffect, useRef } from 'react';
import { calm, clamp, small, useDesktop } from './desktop.js';
import { discard, prepare } from './genie.js';
import { Icon } from './icons.jsx';

export function centre(win, step = 0) {
  const bar = document.getElementById('bar').offsetHeight;
  const dock = document.getElementById('dock').offsetHeight + 16;
  return {
    left: clamp((innerWidth - win.offsetWidth) / 2 + step, 0, Math.max(0, innerWidth - win.offsetWidth)),
    top: Math.max(bar + 4, bar + (innerHeight - bar - dock - win.offsetHeight) / 2 + step),
  };
}

export default function Window({ state, app, active, children }) {
  const d = useDesktop();
  const ref = useRef(null);
  const { id, phase, pos, z, zoomed, noside } = state;

  useLayoutEffect(() => {
    const win = ref.current;
    d.elements.set(id, win);
    d.update(id, { pos: centre(win, state.step) });
    if (!calm.matches) win.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.2,.9,.3,1)' });
    return () => d.elements.delete(id);
  }, []);
  useLayoutEffect(() => {
    if (active && !ref.current.contains(document.activeElement)) ref.current.focus({ preventScroll: true });
  }, [active]);

  const onPointerDown = (e) => {
    if (!active) d.raise(id);
    const drag = e.target.closest('[data-drag]');
    if (!drag || e.button !== 0 || e.target.closest('button, a, input, label') || zoomed || small.matches) return;
    const win = ref.current;
    const dx = e.clientX - win.offsetLeft;
    const dy = e.clientY - win.offsetTop;
    const top = document.getElementById('bar').offsetHeight;
    const next = { left: win.offsetLeft, top: win.offsetTop };
    drag.setPointerCapture(e.pointerId);
    // Moves the element directly and tells React once, at the end.
    drag.onpointermove = (m) => {
      // Part of the title bar stays on screen, so the window can always be dragged back.
      next.left = clamp(m.clientX - dx, 90 - win.offsetWidth, innerWidth - 90);
      next.top = clamp(m.clientY - dy, top, innerHeight - 60);
      win.style.left = `${next.left}px`;
      win.style.top = `${next.top}px`;
    };
    drag.onlostpointercapture = () => {
      drag.onpointermove = drag.onlostpointercapture = null;
      d.update(id, { pos: next });
    };
  };
  const onDoubleClick = (e) => {
    if (e.target.closest('[data-drag]') && !e.target.closest('button, a, input, label')) d.zoom(id);
  };

  return (
    <section
      ref={ref} tabIndex={-1} role="dialog" aria-label={app.title || app.app} data-id={id}
      className={['win', app.className, active && 'active', zoomed && 'zoomed', noside && 'noside'].filter(Boolean).join(' ')}
      hidden={phase === 'minimized'}
      style={{ width: `${app.w / 10}rem`, height: `${app.h / 10}rem`, left: pos?.left, top: pos?.top, zIndex: z, visibility: phase === 'minimizing' || phase === 'restoring' ? 'hidden' : undefined }}
      onPointerDown={onPointerDown} onDoubleClick={onDoubleClick}
    >
      <div className="content">{children}</div>
    </section>
  );
}

export function Lights({ id }) {
  const d = useDesktop();
  return (
    <div className="lights">
      <button aria-label="Close" onClick={() => d.close(id)}><Icon name="x" /></button>
      <button
        aria-label="Minimize"
        onPointerDown={(e) => {
          if (calm.matches) return;
          prepare(e.currentTarget.closest('.win'));
          // A press that ends elsewhere leaves unused slices behind.
          addEventListener('pointerup', () => setTimeout(discard, 50), { once: true });
        }}
        onClick={(e) => d.minimize(id, e.shiftKey)}
      ><svg className="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg></button>
      <button aria-label="Zoom" onClick={() => d.zoom(id)}><Icon name="plus" /></button>
    </div>
  );
}

export const Tool = ({ icon, label, on, ...rest }) => <button aria-label={label} title={label} aria-pressed={on} {...rest}><Icon name={icon} /></button>;
export const Pill = ({ children, ...rest }) => <div className="pill" {...rest}>{children}</div>;
export const Search = ({ value, onChange }) => (
  <label className="pill search"><Icon name="search" /><input type="search" placeholder="Search" aria-label="Search" value={value} onChange={(e) => onChange(e.target.value)} /></label>
);

export function Sidebar({ id, children }) {
  const d = useDesktop();
  return (
    <aside className="side">
      <div className="top" data-drag><Lights id={id} /><Pill><Tool icon="sidebar" label="Hide sidebar" onClick={() => d.toggleSidebar(id)} /></Pill></div>
      {children}
    </aside>
  );
}
export const SideItem = ({ icon, label, on, onClick }) => <button className="item" aria-current={on || undefined} onClick={onClick}><Icon name={icon} /><span>{label}</span></button>;

// Windows with a sidebar show the traffic lights here once the sidebar is hidden.
export const Toolbar = ({ id, narrow, title, sub, wraps, children }) => (
  <div className={`toolbar ${wraps ? 'wraps' : ''}`} data-drag>
    {narrow ? <span className="narrow"><Lights id={id} /></span> : <Lights id={id} />}
    {title && <h2>{title}{sub && <small>{sub}</small>}</h2>}
    {children}
  </div>
);
