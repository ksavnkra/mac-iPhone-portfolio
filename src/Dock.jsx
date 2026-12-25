import { useEffect, useLayoutEffect, useRef } from 'react';
import { apps } from './apps/index.jsx';
import { calm, clamp, useDesktop } from './desktop.js';
import { still } from './genie.js';
import { appIcon } from './icons.jsx';

// [icon, label, what it starts, the window that lights its dot]
const items = [['finder', 'Finder', 'portfolio', 'finder'], ['safari', 'Projects', 'projects'], ['messages', 'Messages', 'messages', 'messages'], ['mail', 'Contact', 'contact', 'contact'], ['spotify', 'Spotify', 'spotify', 'spotify'], ['siri', 'Siri', 'siri']];

const GROWTH = .55; // the icon under the pointer grows by this much
const REACH = 2.8; // icons on each side that grow with it

// Magnification, as on a Mac: icons swell in a wave around the pointer and push their
// neighbours aside, while the spot under the pointer stays under it.
function useMagnify(ref) {
  useEffect(() => {
    if (calm.matches) return;
    const dock = ref.current;
    let x = 0, target = 0, amount = 0, frame = 0, last = 0;
    const draw = (now) => {
      amount += (target - amount) * (1 - Math.exp((last - now) / 55));
      last = now;
      if (Math.abs(target - amount) < .004) amount = target;
      // Work from the resting layout. Measuring the moving icons would make them jitter.
      const icon = parseFloat(getComputedStyle(dock).height) / 1.52;
      const items = [...dock.children].map((el) => ({ el, grows: el.tagName === 'BUTTON', width: el.tagName === 'BUTTON' ? icon : 1 + icon * .2 }));
      const total = items.reduce((sum, i) => sum + i.width + icon * .14, icon * .46);
      let left = (innerWidth - total) / 2 + icon * .3;
      let grown = 0, before = 0;
      for (const { el, grows, width } of items) {
        if (grows) {
          const far = Math.min(1, Math.abs(x - left - width / 2) / (icon * REACH));
          const extra = GROWTH * amount * Math.cos(far * Math.PI / 2) ** 2;
          el.style.setProperty('--s', 1 + extra);
          grown += extra * icon;
          before += extra * icon * clamp((x - left) / width, 0, 1);
        }
        left += width + icon * .14;
      }
      dock.style.translate = `${grown / 2 - before}px`;
      frame = amount === target ? 0 : requestAnimationFrame(draw);
    };
    const wake = () => { if (!frame) { last = performance.now() - 8; frame = requestAnimationFrame(draw); } };
    const move = (e) => { if (e.pointerType === 'mouse') { x = e.clientX; target = 1; wake(); } };
    const leave = () => { target = 0; wake(); };
    dock.addEventListener('pointermove', move);
    dock.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(frame); dock.removeEventListener('pointermove', move); dock.removeEventListener('pointerleave', leave); };
  }, []);
}

export default function Dock() {
  const d = useDesktop();
  const ref = useRef(null);
  useMagnify(ref);
  const running = (id) => d.windows.some((w) => w.id === id && w.phase !== 'closing');
  const launch = (e, target, id) => {
    if (id && !running(id) && !calm.matches) e.currentTarget.firstElementChild.animate([{ transform: 'none' }, { transform: 'translateY(-55%)' }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.3,0,.4,1)' });
    // The Finder icon brings back whatever folder was open, as on a Mac.
    if (target === 'portfolio' && running('finder')) d.open('finder'); else d.start(target);
  };
  const item = ([icon, label, target, id]) => (
    <button key={label} aria-label={label + (id === 'messages' && d.unread ? ', 1 unread' : '')} className={id && running(id) ? 'running' : ''} onClick={(e) => launch(e, target, id)}><img src={appIcon(icon)} alt="" />{id === 'messages' && d.unread && <i className="badge" aria-hidden="true">1</i>}<em aria-hidden="true">{label}</em></button>
  );
  return (
    <nav id="dock" aria-label="Dock" ref={ref}>
      {items.map(item)}<hr />
      {d.windows.filter((w) => ['minimizing', 'minimized', 'restoring', 'leaving'].includes(w.phase)).map((w) => <Tile key={w.id} state={w} />)}
      {item(['trash', 'Trash', 'trash'])}
    </nav>
  );
}

// A minimized window: a small still copy of it, with its app's badge.
function Tile({ state: { id, phase } }) {
  const d = useDesktop();
  const button = useRef(null);
  const thumb = useRef(null);
  const name = apps[id].title || d.finder.place;
  useLayoutEffect(() => {
    const win = d.elements.get(id);
    const size = button.current.offsetWidth;
    // Read the shape from the style: the window itself may already be hidden.
    const copy = still(win);
    const [w, h] = [parseFloat(copy.style.width), parseFloat(copy.style.height)];
    copy.style.transform = `scale(${size / Math.max(w, h)})`;
    thumb.current.style.cssText = `width:${size * Math.min(1, w / h)}px;height:${size * Math.min(1, h / w)}px`;
    thumb.current.replaceChildren(copy);
    d.elements.set(`tile:${id}`, button.current);
    return () => d.elements.delete(`tile:${id}`);
  }, []);
  return (
    <button ref={button} className={`tile ${phase === 'minimized' ? '' : 'waiting'}`} aria-label={`${name}, minimized`} onClick={(e) => d.restore(id, e.shiftKey)}>
      <span className="thumb" ref={thumb} /><img src={appIcon(apps[id].icon)} alt="" /><em aria-hidden="true">{name}</em>
    </button>
  );
}
