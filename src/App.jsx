import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { apps } from './apps/index.jsx';
import { SITE } from './content.js';
import { calm, clamp, Desktop, openUrl, small, useLive } from './desktop.js';
import Dock from './Dock.jsx';
import { genie } from './genie.js';
import { appIcon, Icon } from './icons.jsx';
import Lock from './Lock.jsx';
import MenuBar, { Notification } from './MenuBar.jsx';
import { useMusic } from './music.js';
import Siri from './Siri.jsx';
import Window, { centre } from './Window.jsx';

// phase: open, closing, minimizing, minimized, restoring, or leaving (open, its Dock tile still shrinking).
const usable = (w) => w.phase === 'open' || w.phase === 'leaving';
const frontmost = (windows) => windows.filter(usable).sort((a, b) => b.z - a.z)[0]?.id;

// Dragging on the empty desktop draws the Mac's selection box, behind any open windows.
function startSelection(e) {
  const desktop = e.currentTarget;
  if (e.target !== desktop || e.button !== 0 || e.pointerType === 'touch') return;
  const box = desktop.querySelector('#selection');
  const top = document.getElementById('bar').offsetHeight;
  const [x, y] = [e.clientX, e.clientY];
  desktop.setPointerCapture(e.pointerId);
  desktop.onpointermove = (m) => {
    const [mx, my] = [clamp(m.clientX, 0, innerWidth), clamp(m.clientY, top, innerHeight)];
    box.hidden = false;
    box.style.cssText = `left:${Math.min(x, mx)}px;top:${Math.min(y, my)}px;width:${Math.abs(mx - x)}px;height:${Math.abs(my - y)}px`;
  };
  desktop.onlostpointercapture = () => { desktop.onpointermove = desktop.onlostpointercapture = null; box.hidden = true; };
}

// The note goes where it is dragged, always whole and below the menu bar.
function dragNote(e) {
  if (e.button !== 0 || e.target.closest('button')) return;
  const note = e.currentTarget;
  const [dx, dy] = [e.clientX - note.offsetLeft, e.clientY - note.offsetTop];
  const top = document.getElementById('bar').offsetHeight;
  note.setPointerCapture(e.pointerId);
  note.onpointermove = (m) => {
    // Percentages keep its place when the browser window changes size.
    note.style.left = `${clamp(m.clientX - dx, 0, innerWidth - note.offsetWidth) / innerWidth * 100}%`;
    note.style.top = `${clamp(m.clientY - dy, top, innerHeight - note.offsetHeight) / innerHeight * 100}%`;
  };
  note.onlostpointercapture = () => { note.onpointermove = note.onlostpointercapture = null; };
}

export default function App() {
  const [windows, setWindows, live] = useLive([]);
  const [finder, setFinder, liveFinder] = useLive({ place: 'Portfolio', view: 'grid', past: [], future: [], selected: 0, query: '' });
  const [panel, setPanel] = useState(null); // { menu | status | siri, button }
  const [notice, setNotice] = useState(null);
  const [lock, setLock] = useState('locked'); // 'locked', 'leaving' while it fades, then null
  const [sticky, setSticky] = useState(true);
  const [signal, setSignal] = useState(false);
  const [toggles, setToggles] = useState({ wifi: true, bt: true, air: false, dnd: true, night: false });
  const [unread, setUnread] = useState(true); // Alfred's message
  const [brightness, setBrightness] = useState(100);
  const elements = useRef(new Map()).current;
  const noticeTimer = useRef(0);

  const notify = (image, title, text, target) => {
    clearTimeout(noticeTimer.current);
    setNotice({ image, title, text, target, key: Date.now() });
    noticeTimer.current = setTimeout(() => setNotice(null), 5000);
  };
  const music = useMusic(notify);

  // Built once: these read the latest state through `live`, so they never go stale.
  const actions = useMemo(() => {
    const find = (id) => live.current.find((w) => w.id === id);
    const update = (id, change) => setWindows((all) => all.map((w) => w.id === id ? { ...w, ...change } : w));
    const top = () => Math.max(0, ...live.current.map((w) => w.z)) + 1;
    const raise = (id) => update(id, { z: top() });

    const open = (id) => {
      const w = find(id);
      if (!w) return setWindows((all) => [...all, { id, phase: 'open', z: top(), step: id.startsWith('file:') ? (all.length + 1) * 22 : 0 }]);
      if (w.phase === 'minimized') return restore(id);
      if (w.phase === 'closing') { elements.get(id)?.getAnimations().forEach((a) => a.cancel()); update(id, { phase: 'open' }); }
      raise(id);
    };
    const close = async (id) => {
      const minimized = find(id).phase === 'minimized';
      update(id, { phase: 'closing' });
      if (!minimized && !calm.matches) {
        await elements.get(id).animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.96)' }], { duration: 140, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
      }
      setWindows((all) => all.filter((w) => w.id !== id || w.phase !== 'closing')); // it may have been opened again meanwhile
    };
    const minimize = async (id, slow) => {
      if (!usable(find(id)) || find(id).phase === 'leaving') return;
      if (id === 'spotify') music.pause(); // YouTube does not allow playback from a hidden player
      if (calm.matches) return update(id, { phase: 'minimized' });
      flushSync(() => update(id, { phase: 'minimizing' }));
      const tile = elements.get(`tile:${id}`);
      const moving = genie(elements.get(id), tile.querySelector('.thumb'), { slow });
      tile.animate([{ width: 0, marginLeft: 0 }, {}], { duration: 260, easing: 'ease-out' });
      const clean = await moving;
      flushSync(() => update(id, { phase: 'minimized' }));
      clean();
    };
    const restore = async (id, slow) => {
      if (find(id).phase !== 'minimized') return;
      if (calm.matches) { update(id, { phase: 'open' }); return raise(id); }
      flushSync(() => update(id, { phase: 'restoring' }));
      const tile = elements.get(`tile:${id}`);
      const clean = await genie(elements.get(id), tile.querySelector('.thumb'), { back: true, slow });
      flushSync(() => update(id, { phase: 'leaving', z: top() }));
      clean();
      await tile.animate([{}, { width: 0, marginLeft: 0 }], { duration: 200, easing: 'ease-in', fill: 'forwards' }).finished;
      if (find(id)?.phase === 'leaving') update(id, { phase: 'open' });
    };
    const zoom = (id) => {
      const win = elements.get(id);
      if (apps[id].fixed || small.matches) return;
      const size = () => ({ left: `${win.offsetLeft}px`, top: `${win.offsetTop}px`, width: `${win.offsetWidth}px`, height: `${win.offsetHeight}px` });
      const from = size();
      flushSync(() => update(id, { zoomed: !find(id).zoomed }));
      if (!calm.matches) win.animate([from, size()], { duration: 260, easing: 'cubic-bezier(.3,.7,.2,1)' });
    };
    const toggleSidebar = (id) => update(id, { noside: !find(id).noside });

    const show = (place, change) => {
      setFinder({ place, query: '', selected: 0, view: place === 'Projects' ? 'gal' : 'grid', ...change });
      open('finder');
    };
    const finderGo = (place) => {
      const { place: from, past } = liveFinder.current;
      show(place, place === from ? {} : { past: [...past, from], future: [] });
    };
    const finderTravel = (from, to) => {
      const f = liveFinder.current;
      show(f[from].at(-1), { [from]: f[from].slice(0, -1), [to]: [...f[to], f.place] });
    };

    const onActive = (fn) => () => { const id = frontmost(live.current); if (id) fn(id); };
    const named = {
      portfolio: () => finderGo('Portfolio'), projects: () => finderGo('Projects'), certificates: () => finderGo('Certificates'), trash: () => finderGo('Trash'), cave: () => finderGo('Cave HD'),
      siri: () => setPanel({ siri: 'listen' }), search: () => setPanel({ siri: 'type' }), signal: () => setSignal(true), night: () => setToggles((t) => ({ ...t, night: true })), day: () => setToggles((t) => ({ ...t, night: false })),
      github: () => openUrl(SITE.contact.github), linkedin: () => openUrl(SITE.contact.linkedin),
      download: () => Object.assign(document.createElement('a'), { href: SITE.resume, download: '' }).click(),
      minimize: onActive(minimize), zoom: onActive(zoom), close: onActive(close), sidebar: onActive(toggleSidebar),
      center: onActive((id) => update(id, { pos: centre(elements.get(id)) })),
      quit: () => live.current.forEach((w) => close(w.id)),
      fullscreen: () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(),
      restart: () => location.reload(),
      lock: () => { music.pause(); setLock('locked'); }, // the player may not play while covered
    };
    // Everything a menu item, Dock icon, guide link or Siri can start.
    const start = (id) => {
      if (id.startsWith('cmd:')) document.execCommand(id.slice(4));
      else if (id.startsWith('view:')) { setFinder({ view: id.slice(5) }); open('finder'); }
      else if (named[id]) named[id]();
      else open(id);
    };
    return { open, close, minimize, restore, zoom, raise, update, toggleSidebar, finderGo, finderTravel, start };
  }, []);

  useEffect(() => {
    if (!panel) return;
    const onDown = (e) => { if (!e.target.closest('.panel, [aria-expanded=true]')) setPanel(null); };
    const onKey = (e) => { if (e.key === 'Escape') { setPanel(null); panel.button?.focus(); } };
    addEventListener('pointerdown', onDown);
    addEventListener('keydown', onKey);
    return () => { removeEventListener('pointerdown', onDown); removeEventListener('keydown', onKey); };
  }, [panel]);

  useEffect(() => {
    if (!signal) return;
    const back = (e) => { e.preventDefault(); e.stopPropagation(); setSignal(false); };
    // The click that opened it must not also close it.
    const timer = setTimeout(() => { addEventListener('click', back, true); addEventListener('keydown', back, true); }, 50);
    return () => { clearTimeout(timer); removeEventListener('click', back, true); removeEventListener('keydown', back, true); };
  }, [signal]);

  // Alfred writes shortly after the Mac is unlocked, until his message has been read.
  useEffect(() => {
    if (lock || !unread) return;
    const timer = setTimeout(() => notify(appIcon('messages'), 'Alfred', SITE.chat.at(-1)[1], 'messages'), 2500);
    return () => clearTimeout(timer);
  }, [lock, unread]);
  const reading = windows.some((w) => w.id === 'messages');
  useEffect(() => { if (reading) { setUnread(false); setNotice((n) => n?.target === 'messages' ? null : n); } }, [reading]);

  const unlock = () => { setLock('leaving'); setTimeout(() => setLock(null), 600); };
  const active = frontmost(windows);
  const flip = (id) => setToggles((t) => ({ ...t, [id]: !t[id] }));
  const name = toggles.night ? 'Batman' : SITE.name;
  const desktop = { ...actions, name, unread, windows, active, elements, finder, setFinder, panel, setPanel, notify, music, toggles, flip, brightness, setBrightness };

  return (
    <Desktop value={desktop}>
      <div className={`${signal ? 'signal' : ''} ${lock === 'locked' ? 'locked' : ''}`}>
        <div id="wallpaper">{(signal || toggles.night) && <div id="signal"><i /><i /><i /></div>}</div>
        <div inert={lock === 'locked'}>
        <main id="windows" onPointerDown={startSelection}>
          {sticky && <p id="sticky" onPointerDown={dragNote}><button aria-label="Close note" onClick={() => setSticky(false)}><Icon name="x" /></button>{SITE.sticky}</p>}
          <div id="selection" hidden />
          {windows.map((w) => {
            const app = apps[w.id];
            return <Window key={w.id} state={w} app={app} active={w.id === active}><app.Body id={w.id} file={app.file} /></Window>;
          })}
        </main>
        <Dock />
        <MenuBar appName={active ? apps[active].app : 'Finder'} />
        {panel?.siri && <Siri key={panel.siri} listen={panel.siri === 'listen'} />}
        </div>
        {lock && <Lock leaving={lock === 'leaving'} unlock={unlock} />}
        <div id="notice" role="status">
          {signal ? <Notification image="assets/clues/signal.webp" title="Someone needs you">All windows closed. Click to come back.</Notification>
            : notice && !panel && <Notification key={notice.key} image={notice.image} title={notice.title} onClick={notice.target && (() => { setNotice(null); actions.start(notice.target); })}>{notice.text}</Notification>}
        </div>
        <div id="dimmer" style={{ opacity: (100 - brightness) / 100 }} />
      </div>
    </Desktop>
  );
}
