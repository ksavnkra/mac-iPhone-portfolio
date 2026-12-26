import { useState } from 'react';
import { SITE } from '../content.js';
import { calm, useDesktop } from '../desktop.js';
import { Pill, Search, SideItem, Sidebar, Tool, Toolbar } from '../Window.jsx';
import { appIcon, Icon } from '../icons.jsx';
import { places } from './files.jsx';

const views = [['grid', 'Icons'], ['list', 'List'], ['cols', 'Columns'], ['gal', 'Gallery']];
const sections = [
  [null, [['clock', 'Recents'], ['folder', 'Shared']]],
  ['Favorites', [['home', 'Portfolio'], ['folder', 'Projects'], ['folder', 'Certificates']]],
  ['Locations', [['cloud', 'iCloud Drive'], ['folder', 'Cave HD'], ['globe', 'Network'], ['trash', 'Trash']]],
];

export const share = (d) => {
  if (navigator.share) return navigator.share({ title: document.title, url: location.href }).catch(() => {});
  navigator.clipboard?.writeText(location.href).then(() => d.notify(appIcon('finder'), 'Finder', 'Link copied.'));
};

export default function Finder({ id }) {
  const d = useDesktop();
  const { place, view, past, future, query, selected } = d.finder;
  const locked = place === 'Cave HD' && !d.finder.cave;
  const items = locked ? [] : places[place].filter((i) => i.name.toLowerCase().includes(query.toLowerCase()));
  const current = items[selected] || items[0];
  const open = (item) => item.go ? d.finderGo(item.go) : item.open(d);

  const files = items.map((item, n) => (
    <button
      key={item.name} className="file" aria-pressed={item === current}
      onClick={(e) => {
        d.setFinder({ selected: n });
        // Keyboard and touch have no double-click: Enter or a tap opens straight away.
        if (e.detail !== 1 || e.nativeEvent.pointerType === 'touch') open(item);
      }}
    >
      <span className="pic">{item.icon}</span><span className="name">{item.name}</span>{view === 'list' && <span className="kind">{item.kind}</span>}
    </button>
  ));

  return <>
    <Sidebar id={id}>
      {sections.map(([title, list]) => (
        <div key={title}>{title && <h3>{title}</h3>}{list.map(([icon, name]) => <SideItem key={name} icon={icon} label={name} on={place === name} onClick={() => d.finderGo(name)} />)}</div>
      ))}
    </Sidebar>
    <div className="main">
      <Toolbar id={id} narrow wraps>
        <Pill><Tool icon="L" label="Back" disabled={!past.length} onClick={() => d.finderTravel('past', 'future')} /><u /><Tool icon="Rr" label="Forward" disabled={!future.length} onClick={() => d.finderTravel('future', 'past')} /></Pill>
        <h2>{place}</h2>
        <Pill role="group" aria-label="View">{views.map(([v, label]) => <Tool key={v} icon={v} label={`Show as ${label}`} on={view === v} onClick={() => d.setFinder({ view: v })} />)}</Pill>
        <Pill><Tool icon="share" label="Copy link to this portfolio" onClick={() => share(d)} /></Pill>
        <Search value={query} onChange={(q) => d.setFinder({ query: q, selected: 0 })} />
      </Toolbar>
      {place === 'Trash' && <div className="strip">Trash<button className="btn" onClick={() => d.notify(appIcon('trash'), 'Trash', 'These items can’t be deleted because someone keeps putting them back.')}>Empty</button></div>}
      <div className={`files ${view}`}>
        {locked ? <CaveLock /> : !current ? <p className="empty">{query ? 'No results' : 'This folder is empty.'}</p>
          : view === 'gal' ? <><div className="stage"><div className="big">{current.icon}</div><div className="film">{files}</div></div><Inspector item={current} open={open} /></>
            : view === 'cols' ? <><div className="column">{files}</div><div className="stage"><div className="big">{current.icon}</div></div><Inspector item={current} open={open} /></>
              : view === 'list' ? <div className="rows"><div className="headrow"><span>Name</span><span>Kind</span></div>{files}</div> : files}
      </div>
    </div>
  </>;
}

export function CaveLock() {
  const d = useDesktop();
  const [hint, setHint] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    const input = e.currentTarget.elements.password;
    if (SITE.cavePassword.test(input.value.trim())) {
      d.setFinder({ cave: true });
      return d.notify(appIcon('messages'), 'Alfred', `Welcome home, Master ${SITE.name}.`);
    }
    setHint(true);
    input.value = '';
    input.focus();
    if (!calm.matches) input.animate([0, -8, 8, -6, 6, 0].map((x) => ({ transform: `translateX(${x}px)` })), 320);
  };
  // Not a password field: browsers would offer to save it.
  return (
    <form className="empty cave" onSubmit={submit}>
      <Icon name="lock" /><b>“Cave HD” is locked</b><p>Enter the password to open this disk.</p>
      <input name="password" type="text" aria-label="Password" placeholder="Password" autoComplete="off" autoCapitalize="off" spellCheck={false} />
      <div className="actions"><button type="button" className="btn" onClick={() => setHint(true)}>Show Hint</button><button className="btn blue">Unlock</button></div>
      <p role="status">{hint && <>Hint: Alfred knows. <button type="button" className="link" onClick={() => d.open('messages')}>Read his messages</button></>}</p>
    </form>
  );
}

export const LinkButton = ({ label, url, className = '' }) => url
  ? <a className={`btn ${className}`} href={url} target="_blank" rel="noopener">{label}</a>
  : <button className={`btn ${className}`} disabled>{label}</button>;

function Inspector({ item, open }) {
  const p = item.project;
  return (
    <div className="inspector">
      <h3>{item.name}</h3>{p && <p>{p.text}</p>}
      <hr /><b>Information</b>
      <dl><dt>Kind</dt><dd>{item.kind}</dd>{p && <><dt>Made with</dt><dd>{p.tools}</dd><dt>Created</dt><dd>{p.year}</dd></>}<dt>Last opened</dt><dd>Tonight</dd></dl>
      <hr />
      <div className="actions">{p ? <><LinkButton label="Open" url={p.url} className="blue" /><LinkButton label="View Code" url={p.code} /></> : <button className="btn blue" onClick={() => open(item)}>Open</button>}</div>
    </div>
  );
}
