import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { SITE } from '../content.js';
import { calm, Desktop, openUrl, useDesktop, useLive, useNotice, useSignal } from '../desktop.js';
import { appIcon, Icon } from '../icons.jsx';
import { Notification, useClock } from '../MenuBar.jsx';
import { useMusic } from '../music.js';
import Siri from '../Siri.jsx';
import { appOf, Screen } from './screens.jsx';
import './iphone.css';

/* What is open lives in the browser's history, as { at, n, back }: `at` is the screen (null is the Home Screen) and
   `n` how many steps it is from there. So the iPhone's own swipe from the left edge goes back one screen. */
const start = { at: null, n: 0, back: false };
const tileOf = (at) => document.querySelector(`[data-app="${appOf(at)}"] .tile`);

export default function IPhone() {
  const [nav, setNav, live] = useLive(start);
  const [finder, setFinder] = useLive({}); // cave: true once the password is right
  const [panel, setPanel] = useState(null); // { siri }
  const [notice, setNotice, notify] = useNotice();
  const [lock, setLock] = useState('locked'); // 'locked', 'leaving' while it slides away, then null
  const [signal, setSignal] = useSignal();
  const [toggles, setToggles] = useState({ night: false });
  const [unread, setUnread] = useState(true); // Alfred's message
  const music = useMusic(notify);

  const actions = useMemo(() => {
    let going = false; // a second tap on the home bar must not go back past the site
    // Apps grow out of their icon and shrink back into it. Screens inside an app slide.
    const change = (next, quiet) => {
      const old = live.current;
      const show = () => flushSync(() => setNav(next));
      const kind = !old.at ? 'open' : !next.at ? 'home' : next.n < old.n ? 'pop' : 'push';
      const inside = kind === 'pop' || kind === 'push';
      if (quiet || calm.matches || !document.startViewTransition || old.at === next.at || (inside && appOf(old.at) === 'spotify' && appOf(next.at) === 'spotify')) return show();
      const tile = inside ? null : tileOf(next.at || old.at);
      const name = (value) => { if (tile) tile.style.viewTransitionName = value; };
      document.documentElement.dataset.nav = kind;
      if (kind === 'open') name('app');
      const moving = document.startViewTransition(() => { name(''); show(); if (kind === 'home') name('app'); });
      moving.ready.catch(() => {}); // a newer one took over
      moving.finished.finally(() => name(''));
    };
    const open = (at) => {
      const { at: from, n } = live.current;
      if (at === from) return;
      const next = { at, n: n + 1, back: !!from };
      history.pushState(next, '');
      change(next);
    };
    const home = () => {
      if (going || !live.current.n) return;
      going = true;
      history.go(-live.current.n);
    };
    const popped = (e) => {
      going = false;
      setPanel(null);
      change(e.state ?? start, e.hasUAVisualTransition); // Safari already animated its own swipe
    };
    const finderGo = (place) => open({ Projects: 'projects', Certificates: 'certificates' }[place] || `place:${place}`);
    const named = {
      home, quit: home, trash: () => finderGo('Trash'), cave: () => finderGo('Cave HD'), portfolio: () => finderGo('Portfolio'),
      siri: () => setPanel({ siri: 'listen' }), search: () => setPanel({ siri: 'type' }),
      signal: () => setSignal(true), night: () => setToggles({ night: true }), day: () => setToggles({ night: false }),
      github: () => openUrl(SITE.contact.github), linkedin: () => openUrl(SITE.contact.linkedin),
      lock: () => { music.pause(); home(); setLock('locked'); }, // the player may not play while covered
    };
    return { open, home, popped, finderGo, start: (id) => named[id] ? named[id]() : open(id) };
  }, []);

  useEffect(() => {
    document.title = `${SITE.fullName} | ${SITE.name}’s iPhone`;
    history.replaceState(start, '');
    addEventListener('popstate', actions.popped);
    return () => removeEventListener('popstate', actions.popped);
  }, []);
  useEffect(() => { if (nav.at === 'messages') setUnread(false); }, [nav.at]);
  // Spotify stays open while it has a song: away from it, only its player shows.
  const inSpotify = appOf(nav.at || '') === 'spotify';
  const spotify = useRef(null);
  useEffect(() => { if (spotify.current) spotify.current.style.transform = ''; }, [inSpotify]); // left by the swipe home

  const unlock = (then) => { setSignal(false); setLock('leaving'); setTimeout(() => setLock(null), 500); if (then) actions.open(then); };
  const phone = { ...actions, phone: true, name: toggles.night ? 'Batman' : SITE.name, back: nav.back, unread, finder, setFinder, setPanel, notify, music, toggles, setToggles };

  return (
    <Desktop value={phone}>
      <div className={`phone ${signal || toggles.night ? 'lit' : ''} ${signal && !lock ? 'signal' : ''}`}>
        <div className="under-lock" inert={lock === 'locked'}>
          <Home inert={!!nav.at || !!panel} />
          {nav.at && !inSpotify && <main className="app" key={appOf(nav.at)}><Screen at={nav.at} /><HomeBar /></main>}
          {(inSpotify || music.now) && <section ref={spotify} className={`app ${inSpotify ? '' : 'pip'}`} aria-label="Spotify"><Screen at={inSpotify ? nav.at : 'spotify'} /><HomeBar /></section>}
          {panel && <div className="siri-back" onClick={(e) => { if (e.target === e.currentTarget) setPanel(null); }}><Siri key={panel.siri} listen={panel.siri === 'listen'} /></div>}
        </div>
        {lock && <LockScreen leaving={lock === 'leaving'} unlock={unlock} torch={() => setSignal(true)} />}
        <div id="notice" role="status">
          {signal && !lock ? <Notification image="assets/clues/signal.webp" title="Someone needs you">Tap anywhere to come back.</Notification>
            : notice && <Notification key={notice.key} image={notice.image} title={notice.title} onClick={notice.target && (() => { setNotice(null); actions.start(notice.target); })}>{notice.text}</Notification>}
        </div>
      </div>
    </Desktop>
  );
}

// Follows the finger upwards. `move` gets the distance; `end` gets it once the finger lifts.
const swipeUp = (move, end) => (e) => {
  const el = e.currentTarget;
  const from = e.clientY;
  let up = 0;
  el.setPointerCapture(e.pointerId);
  el.onpointermove = (m) => { up = Math.max(0, from - m.clientY); move(up); };
  el.onlostpointercapture = () => { el.onpointermove = el.onlostpointercapture = null; end(up); };
};
const settle = (el) => { if (!calm.matches) el.animate([{ transform: el.style.transform }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.32,.72,0,1)' }); el.style.transform = ''; };

function HomeBar() {
  const { home } = useDesktop();
  const bar = useRef(null);
  const app = () => bar.current.parentElement;
  return (
    <button
      ref={bar} className="homebar" aria-label="Home Screen" onClick={home}
      onPointerDown={swipeUp((up) => { app().style.transform = `translateY(${up * -.4}px) scale(${1 - Math.min(up, 500) / 1000})`; }, (up) => { if (up > 60) home(); else settle(app()); })}
    />
  );
}

function LockScreen({ leaving, unlock, torch }) {
  const now = useClock();
  const { name, toggles, unread } = useDesktop();
  const ref = useRef(null);
  const extra = (e) => e.target.closest('.glass'); // the message, torch and camera have their own job
  const drag = swipeUp((up) => { ref.current.style.transform = `translateY(${-up}px)`; }, (up) => { if (up > 90) unlock(); else settle(ref.current); });
  return (
    <section ref={ref} className={`lock ${leaving ? 'leaving' : ''}`} aria-label="Lock Screen" onPointerDown={(e) => { if (!extra(e)) drag(e); }} onClick={(e) => { if (!extra(e) && !leaving) unlock(); }}>
      <div className="when"><p>{now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        <strong>{now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/ [AP]M/, '')}</strong>
        <h1>{toggles.night ? name : SITE.fullName}</h1></div>
      {unread && <Notification image={appIcon('messages')} title="Alfred" onClick={() => unlock('messages')}>{SITE.chat.at(-1)[1]}</Notification>}
      <div className="torch"><button className="glass" aria-label="Torch" onClick={torch}><Icon name="torch" /></button><button className="open">Swipe up to open</button><button className="glass" aria-label="Photos" onClick={() => unlock('photos')}><Icon name="camera" /></button></div>
    </section>
  );
}

const files = <svg viewBox="0 0 62 62" aria-hidden="true"><rect width="62" height="62" rx="15" fill="#fff" /><path d="M11 21a4 4 0 0 1 4-4h10l4 4h18a4 4 0 0 1 4 4v3H11z" fill="#1c8ef9" /><path d="M11 26h40v17a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4z" fill="#54b4ff" /></svg>;
const wallet = <svg viewBox="0 0 62 62" aria-hidden="true"><rect width="62" height="62" rx="15" fill="#1c1c1e" /><rect x="10" y="13" width="42" height="14" rx="4" fill="#0a84ff" /><rect x="10" y="19" width="42" height="14" rx="4" fill="#ffb800" /><rect x="10" y="25" width="42" height="14" rx="4" fill="#30d158" /><path d="M10 33h12c3 0 4 5 9 5s6-5 9-5h12v13a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z" fill="#d8d8dc" /></svg>;
const grid = [['resume', 'Resume', 'preview'], ['about', 'About Me', 'notes'], ['skills', 'Skills', 'activity-monitor'], ['certificates', 'Certificates', wallet],
  ['photos', 'Photos', 'photos'], ['files', 'Files', files], ['siri', 'Siri', 'siri'], ['settings', 'Settings', 'system-settings']];
const dock = [['projects', 'Projects', 'safari'], ['messages', 'Messages', 'messages'], ['contact', 'Contact', 'mail'], ['spotify', 'Spotify', 'spotify']];

function Home({ inert }) {
  const now = useClock();
  const { start, toggles, unread } = useDesktop();
  const night = toggles.night;
  const app = ([id, label, icon], hidden) => (
    <button key={id} data-app={id} aria-label={id === 'messages' && unread ? 'Messages, 1 unread' : label} onClick={() => start(id)}>
      <span className="tile">{typeof icon === 'string' ? <img src={appIcon(icon)} alt="" draggable={false} /> : icon}{id === 'messages' && unread && <b className="badge">1</b>}</span>{!hidden && <span className="label">{label}</span>}
    </button>
  );
  return (
    <div className="home" inert={inert}>
      <div className="widgets">
        <button data-app="calendar" aria-label="Calendar" onClick={() => start('calendar')}><span className={`tile cal ${night ? 'night' : ''}`}><em>{night ? 'Tonight' : now.toLocaleDateString('en-US', { weekday: 'long' })}</em><strong>{now.getDate()}</strong>
          {(night ? SITE.calendar.night.slice(0, 2) : SITE.calendar.day.slice(-2)).map(([title, text]) => <span key={title} className="event"><b>{title}</b>{text}</span>)}</span><span className="label">Calendar</span></button>
        <button aria-label={`Note: ${SITE.sticky}`} onClick={() => start('search')}><span className="tile sticky">{SITE.sticky}</span><span className="label">Notes</span></button>
      </div>
      <div className="grid">{grid.map((a) => app(a))}</div>
      <button className="search glass" onClick={() => start('search')}><Icon name="search" />Search</button>
      <nav className="dock glass" aria-label="Dock">{dock.map((a) => app(a, true))}</nav>
    </div>
  );
}
