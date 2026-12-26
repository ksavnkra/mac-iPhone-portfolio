import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SITE } from './content.js';
import { clamp, useDesktop } from './desktop.js';
import { appIcon, Icon } from './icons.jsx';
import { tracks } from './music.js';
import { Cover, Range } from './apps/Spotify.jsx';

// [label, shortcut to show, what it starts]. Without the last one the item is grey.
// The shortcuts are decoration: browsers keep most of these keys for themselves.
const have = (value, id) => value ? id : null;
const menus = {
  apple: [['About This Mac', '', 'mac'], '-', ['System Settings…'], ['App Store…'], '-', ['Force Quit…', '⌥⌘⎋', 'quit'], '-', ['Sleep'], ['Restart…', '', 'restart'], ['Shut Down…'], '-', ['Lock Screen', '⌃⌘Q', 'lock'], [`Log Out ${SITE.name}…`, '⇧⌘Q']],
  Finder: [['Open Portfolio', '⌘O', 'portfolio'], ['About This Mac', '', 'mac'], '-', ['Settings…', '⌘,'], '-', ['Open Trash', '⇧⌘⌫', 'trash'], '-', ['Quit All Windows', '⌥⌘H', 'quit']],
  File: [['Open Resume', '⌘R', 'resume'], ['Download Resume', '⌘S', have(SITE.resume, 'download')], '-', ['New Finder Window', '⌘N', 'portfolio'], ['Close Window', '⌘W', 'close'], '-', ['Find', '⌘F', 'search']],
  Edit: [['About Me', '⌘E', 'about'], '-', ['Undo', '⌘Z', 'cmd:undo'], ['Cut', '⌘X', 'cmd:cut'], ['Copy', '⌘C', 'cmd:copy'], ['Select All', '⌘A', 'cmd:selectAll'], '-', ['Start Dictation…', '', 'siri'], ['Emoji & Symbols']],
  View: [['Projects in Gallery', '⌘4', 'projects'], '-', ['as Icons', '⌘1', 'view:grid'], ['as List', '⌘2', 'view:list'], ['as Columns', '⌘3', 'view:cols'], '-', ['Show or Hide Sidebar', '⌃⌘S', 'sidebar'], ['Enter Full Screen', '', 'fullscreen']],
  Go: [['Contact', '⇧⌘C', 'contact'], '-', ['Portfolio', '⇧⌘H', 'portfolio'], ['Projects', '⇧⌘P', 'projects'], ['Certificates', '', 'certificates'], '-', ['GitHub', '', have(SITE.contact.github, 'github')], ['LinkedIn', '', have(SITE.contact.linkedin, 'linkedin')], '-', ['The Cave', '', 'cave']],
  Window: [['Skills', '⌥⌘S', 'skills'], '-', ['Minimize', '⌘M', 'minimize'], ['Zoom', '', 'zoom'], ['Center', '', 'center']],
  Help: [['Mac User Guide', '⌘?', 'help'], '-', ['Ask Siri', '', 'siri'], '-', ['Who Owns This Mac?']],
};
const names = Object.keys(menus);
const needsWindow = new Set(['close', 'minimize', 'zoom', 'center', 'sidebar', 'quit']);

export default function MenuBar({ appName }) {
  const { panel, setPanel, start } = useDesktop();
  const bar = useRef(null);
  const now = useClock();
  const show = (name, focus) => {
    const button = bar.current.querySelector(`[data-menu="${name}"]`);
    setPanel({ menu: name, button, focus });
  };
  const status = (name, button) => setPanel(panel?.status === name ? null : { status: name, button });
  const day = (o) => now.toLocaleDateString('en-US', o);

  return (
    <header id="bar">
      <nav id="menus" aria-label="Menu bar" ref={bar}>
        {names.map((name) => (
          <button
            key={name} data-menu={name} id={name === 'Finder' ? 'appname' : undefined} aria-label={name === 'apple' ? 'Apple menu' : undefined}
            aria-haspopup="menu" aria-expanded={panel?.menu === name}
            onClick={(e) => panel?.menu === name ? setPanel(null) : show(name, e.detail === 0)}
            onPointerEnter={(e) => { if (e.pointerType === 'mouse' && panel?.menu && panel.menu !== name) show(name); }}
          >{name === 'apple' ? <img src="assets/icons/apple.svg" alt="" /> : name === 'Finder' ? appName : name}</button>
        ))}
      </nav>
      <div id="status">
        <button className="wifi-button" aria-expanded={panel?.status === 'wifi'} aria-label="Wi-Fi" onClick={(e) => status('wifi', e.currentTarget)}><Icon name="wifi" /></button>
        <button aria-label="Search" onClick={() => start('search')}><Icon name="search" /></button>
        <button aria-expanded={panel?.status === 'control'} aria-label="Control Center" onClick={(e) => status('control', e.currentTarget)}>
          <svg className="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="7" rx="3.5" /><circle className="f" cx="17" cy="7.5" r="2.2" /><rect className="f" x="3" y="13" width="18" height="7.5" rx="3.7" /><circle cx="7" cy="16.7" r="1.6" fill="#333" stroke="none" /></svg></button>
        <button id="clock" aria-expanded={panel?.status === 'calendar'} aria-label="Date and time" onClick={(e) => status('calendar', e.currentTarget)}>
          <span>{day({ weekday: 'short', month: 'short', day: 'numeric' }).replace(',', '')}{'  '}</span>{now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</button>
      </div>
      {panel?.menu && <Menu key={panel.menu} panel={panel} show={show} />}
      {panel?.status === 'wifi' && <Wifi />}
      {panel?.status === 'control' && <ControlCenter />}
      {panel?.status === 'calendar' && <Calendar now={now} />}
    </header>
  );
}

export function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const timer = setInterval(() => setNow(new Date()), 5000); return () => clearInterval(timer); }, []);
  return now;
}

function Menu({ panel, show }) {
  const { active, setPanel, start, name } = useDesktop();
  const ref = useRef(null);
  useLayoutEffect(() => {
    ref.current.style.left = `${clamp(panel.button.getBoundingClientRect().left, 4, innerWidth - ref.current.offsetWidth - 4)}px`;
    if (panel.focus) ref.current.querySelector('button:enabled')?.focus();
  }, []);
  useEffect(() => {
    const onKey = (e) => {
      const items = [...ref.current.querySelectorAll('button:enabled')];
      const at = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') items[(at + 1) % items.length].focus();
      else if (e.key === 'ArrowUp') items[(at - 1 + items.length) % items.length].focus();
      else if (e.key === 'ArrowRight') show(names[(names.indexOf(panel.menu) + 1) % names.length], true);
      else if (e.key === 'ArrowLeft') show(names[(names.indexOf(panel.menu) - 1 + names.length) % names.length], true);
      else return;
      e.preventDefault();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);
  // Only a fresh press of Enter picks an item: not Space, and not the Enter still held down from opening the menu.
  const onlyEnter = (e) => { if (e.key === ' ' || (e.key === 'Enter' && e.repeat)) e.preventDefault(); };
  return (
    // preventDefault on press keeps the text selection for Cut and Copy.
    <div ref={ref} className="glass menu panel" role="menu" aria-label={panel.menu} onMouseDown={(e) => e.preventDefault()} onKeyDown={onlyEnter} onKeyUp={onlyEnter}>
      {menus[panel.menu].map((item, i) => item === '-' ? <hr key={i} /> : (
        <button key={i} role="menuitem" tabIndex={-1} disabled={!item[2] || (needsWindow.has(item[2]) && !active)} onClick={() => { setPanel(null); start(item[2]); }}>{item[0].replace(SITE.name, name)}<span aria-hidden="true">{item[1]}</span></button>
      ))}
    </div>
  );
}

function Wifi() {
  const { toggles, flip } = useDesktop();
  const net = (name, on) => <div key={name} className={`net ${on ? 'on' : ''}`}><i><Icon name="wifi" /></i>{name}<Icon name="lock" /></div>;
  return (
    <div className="status wifi panel"><div className="glass">
      <div className="line"><b>Wi-Fi</b><button className="switch" role="switch" aria-checked={toggles.wifi} aria-label="Wi-Fi" onClick={() => flip('wifi')} /></div><hr />
      {toggles.wifi ? <><h3>Known Network</h3>{net('Cave_5G', true)}<hr /><h3>Other Networks</h3>{['Manor Guest', 'Police Van 3', 'Definitely Not A Cave'].map((n) => net(n))}</> : <p>Wi-Fi is off. Only the bats can find you now.</p>}
    </div></div>
  );
}

function ControlCenter() {
  const { toggles, flip, music, open, windows, brightness, setBrightness } = useDesktop();
  const round = (id, icon, label) => <button className={`round ${id}`} aria-pressed={toggles[id]} aria-label={label} onClick={() => flip(id)}><Icon name={icon} /></button>;
  const track = music.now || tracks[0];
  // The player lives in the Spotify window, so that has to be open for sound.
  const play = () => windows.some((w) => w.id === 'spotify' && w.phase === 'open') ? music.toggle() : open('spotify');
  return (
    <div className="status control panel">
      <div className="glass a">{round('wifi', 'wifi', 'Wi-Fi')}<span><b>Wi-Fi</b>{toggles.wifi ? 'Cave_5G' : 'Off'}</span></div>
      <div className="glass b">{round('bt', 'bt', 'Bluetooth')}</div>
      <div className="glass c">{round('air', 'air', 'AirDrop')}</div>
      <div className="glass d mini"><Cover src={track.cover} /><b>{track.title}</b><span>{track.artists[0]}<button aria-label={music.playing ? 'Pause' : 'Play'} onClick={play}><Icon name={music.playing ? 'pause' : 'play'} /></button></span></div>
      <div className="glass e">{round('dnd', 'moon', 'Do Not Disturb')}<span><b>Do Not Disturb</b>{toggles.dnd ? 'Until sunrise' : 'Off'}</span></div>
      <div className="glass n">{round('night', 'bat', 'Night Mode')}<span><b>Night Mode</b>{toggles.night ? 'You are Batman until sunrise' : 'Off'}</span></div>
      <label className="glass f"><b>Display</b><span><Icon name="sun" /><Range min={20} value={brightness} onChange={(e) => setBrightness(+e.target.value)} /></span></label>
      <label className="glass g"><b>Sound</b><span><Icon name="vol" /><Range value={music.volume} onChange={(e) => music.setVolume(+e.target.value)} /></span></label>
    </div>
  );
}

export const events = [[SITE.name, '#0a84ff', SITE.calendar.day], ['Batman', '#ffd60a', SITE.calendar.night]];
function Calendar({ now }) {
  const { setPanel, start } = useDesktop();
  const lead = new Date(now.getFullYear(), now.getMonth(), 1).getDay();
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const name = (o) => now.toLocaleDateString('en-US', o);
  return (
    <div className="status calendar panel">
      <div className="glass calendar">
        <div className="today"><span>{name({ weekday: 'long' })}</span><b>{now.getDate()}</b></div>
        <div className="month"><h3>{name({ month: 'long' })}</h3>
          {[...'SMTWTFS'].map((c, i) => <i key={i}>{c}</i>)}{Array.from({ length: lead }, (_, i) => <span key={-i - 1} />)}
          {Array.from({ length: days }, (_, i) => <span key={i} className={i + 1 === now.getDate() ? 'on' : ''}>{i + 1}</span>)}</div>
        <hr />{events.map(([who, color, list]) => <div key={who} className="agenda" style={{ '--c': color }}><h3>{who}</h3>{list.map(([title, text]) => <div key={title} className="event"><b>{title}</b>{text}</div>)}</div>)}
      </div>
      <Notification image={appIcon('messages')} title="Alfred" when="4m ago" onClick={() => { setPanel(null); start('messages'); }}>{SITE.chat.at(-1)[1]}</Notification>
    </div>
  );
}

export function Notification({ image, title, when = 'now', onClick, children }) {
  const Box = onClick ? 'button' : 'div';
  return <Box className="glass note" onClick={onClick}><img src={image} alt="" /><div><b>{title}<span>{when}</span></b>{children}</div></Box>;
}
