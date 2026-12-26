import { useEffect, useRef, useState } from 'react';
import { Cover, Face, List, More, Out, Progress } from '../apps/Spotify.jsx';
import { useDesktop } from '../desktop.js';
import { Icon } from '../icons.jsx';
import { library, tracks } from '../music.js';
import spotify from '../spotify.json';

const tabs = [['home', 'Home', 'home'], ['search', 'Search', 'search'], ['library', 'Your Library', 'lib']];

// `which` is a list, such as 'Playlists:0', or nothing for the tabs. The player stays put while the lists change,
// and floats over the other screens: YouTube does not allow it to be hidden while it plays.
export default function Spotify({ which }) {
  const { music, open } = useDesktop();
  const [tab, setTab] = useState('home');
  const [shelf, setShelf] = useState('Playlists');
  const [query, setQuery] = useState('');
  const screen = useRef(null);
  useEffect(() => music.attach(screen.current), []);

  const [kind, index] = which.split(':');
  const list = which && library[kind][index];
  const pick = (name, i) => open(`spotify:${name}:${i}`);
  const go = (id) => { setTab(id); if (which) open('spotify'); };
  const q = query.trim().toLowerCase();
  const found = q && tracks.filter((t) => `${t.title} ${t.artist} ${t.album}`.toLowerCase().includes(q));
  const now = music.now;

  return (
    <div className="shell spot">
      <section className="pane list" key={`${which}${tab}`} style={{ '--tint': (list || spotify).color }}>
        {list ? <><button className="round-btn over-hero" aria-label="Back" onClick={() => history.back()}><Icon name="L" /></button><List list={list} /></>
          : tab === 'home' ? <>
            <div className="hero"><Face /><div><h1>{spotify.name}</h1><p>{spotify.total.toLocaleString('en-US')} public {spotify.total === 1 ? 'playlist' : 'playlists'}</p></div></div>
            <div className="tabbed"><Out url={spotify.url} className="follow">Follow</Out><h2>Playlists</h2>
              <div className="tiles">{library.Playlists.map((l, i) => <button key={l.url || l.name} onClick={() => pick('Playlists', i)}><Cover src={l.cover} /><b>{l.name}</b></button>)}</div>
              <More count={spotify.total - library.Playlists.length} url={spotify.url} /></div></>
            : tab === 'search' ? <div className="tabbed"><h1>Search</h1><label className="find"><Icon name="search" /><input type="search" placeholder="What do you want to listen to?" aria-label="What do you want to listen to?" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
              {found && <List list={{ name: 'Search', kind: 'Results', tracks: found }} />}</div>
              : <div className="tabbed"><h1>Your Library</h1><div className="chips">{Object.keys(library).map((k) => <button key={k} aria-pressed={k === shelf} onClick={() => setShelf(k)}>{k}</button>)}</div>
                {library[shelf].map((l, i) => <button key={l.url || l.name} className="entry" onClick={() => pick(shelf, i)}><Cover src={l.cover} /><span><b>{l.name}</b>{l.sub}</span></button>)}</div>}
      </section>
      <div className={`playing ${now ? '' : 'idle'}`} inert={!now}>
        <div className="screen"><div ref={screen} />{now && !now.youtube && <Cover src={now.cover} />}</div>
        <div className="about-now"><button className="stop" aria-label="Stop the music" onClick={music.stop}><Icon name="x" /></button><small>{now && !now.youtube ? '30-second preview' : `Playing from ${music.from}`}</small><b>{now?.title}</b><span>{now?.artist}</span>
          <div className="ctl"><button aria-label="Previous" onClick={() => music.skip(-1)}><Icon name="prev" /></button><button className="disc white" aria-label={music.playing ? 'Pause' : 'Play'} onClick={() => music.toggle()}><Icon name={music.playing ? 'pause' : 'play'} /></button><button aria-label="Next" onClick={() => music.skip(1)}><Icon name="next" /></button></div>
          <Progress /></div>
      </div>
      <nav className="tabs-bar" aria-label="Spotify">{tabs.map(([id, label, icon]) => <button key={id} aria-current={(tab === id && !which) || undefined} onClick={() => go(id)}><Icon name={icon} />{label}</button>)}</nav>
    </div>
  );
}
