import { useEffect, useRef, useState } from 'react';
import { useDesktop } from '../desktop.js';
import { Icon } from '../icons.jsx';
import { library, playable, tracks } from '../music.js';
import spotify from '../spotify.json';
import { Lights } from '../Window.jsx';

export const Cover = ({ src }) => <img className="cover" src={src} alt="" loading="lazy" />;
export const Face = () => <span className="face">{spotify.image ? <img src={spotify.image} alt="" /> : spotify.name[0].toUpperCase()}</span>;
export const Out = ({ url, ...rest }) => url && <a href={url} target="_blank" rel="noopener" {...rest} />;
export const Range = ({ value, max = 100, min = 0, ...rest }) => <input type="range" min={min} max={max} value={value} style={{ '--at': `${(value - min) / (max - min) * 100}%` }} {...rest} />;
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export default function Spotify({ id }) {
  const { music } = useDesktop();
  const [shelf, setShelf] = useState('Playlists');
  const [list, setList] = useState('me'); // 'me' is the profile, null the home page
  const [query, setQuery] = useState('');
  const screen = useRef(null);
  useEffect(() => music.attach(screen.current), []);

  const q = query.trim().toLowerCase();
  const shown = q ? { name: 'Search', kind: 'Results', tracks: tracks.filter((t) => `${t.title} ${t.artist} ${t.album}`.toLowerCase().includes(q)) } : list;
  const pick = (next) => { setQuery(''); setList(next); };
  const now = music.now || music.queue[0] || tracks[0];

  return (
    <div className="shell">
      <header data-drag><Lights id={id} />
        <button className="disc" aria-label="Home" onClick={() => { setShelf('Playlists'); pick(null); }}><Icon name="home" /></button>
        <label className="find"><Icon name="search" /><input type="search" placeholder="What do you want to play?" aria-label="What do you want to play?" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
        <button className="me" aria-label="Profile" onClick={() => pick('me')}><Face /></button>
      </header>
      <div className="panes">
        <aside className="pane library"><h3><Icon name="lib" />Your Library</h3>
          <div className="chips">{Object.keys(library).map((k) => <button key={k} aria-pressed={k === shelf} onClick={() => setShelf(k)}>{k}</button>)}</div>
          <div className="scroll">{library[shelf].map((l) => <button key={l.url || l.name} className="entry" aria-current={l === shown} onClick={() => pick(l)}><Cover src={l.cover} /><span><b>{l.name}</b>{l.sub}</span></button>)}</div>
        </aside>
        <section className="pane list" key={shown?.name ?? shown} style={{ '--tint': (shown === 'me' ? spotify : shown)?.color }}>{shown === 'me' ? <Profile pick={pick} /> : shown ? <List list={shown} /> : <Home pick={pick} />}</section>
        <aside className="pane now"><h3>{music.from}</h3><div className="screen" data-poster={now.cover}><div ref={screen} />{!now.youtube && <Cover src={now.cover} />}</div><h2>{now.title}</h2><p>{!now.youtube && <small>Preview</small>}{now.artist}</p>
          <div className="about"><b>About the listener</b><p>Listens between 10 PM and 5 AM. Always alone. Mostly on rooftops.</p></div></aside>
      </div>
      <footer>
        <div className="song"><Cover src={now.cover} /><span><b>{now.title}</b>{now.artist}</span></div>
        <div className="controls">
          <div><Shuffle /><button aria-label="Previous" onClick={() => music.skip(-1)}><Icon name="prev" /></button>
            <button className="disc white" aria-label={music.playing ? 'Pause' : 'Play'} onClick={() => music.toggle(shown?.tracks?.some(playable) ? shown : undefined)}><Icon name={music.playing ? 'pause' : 'play'} /></button>
            <button aria-label="Next" onClick={() => music.skip(1)}><Icon name="next" /></button>
            <button className={`mode ${music.repeat === 2 ? 'one' : ''}`} aria-label={`Repeat: ${['off', 'all', 'one song'][music.repeat]}`} aria-pressed={music.repeat > 0} onClick={music.cycleRepeat}><Icon name="rep" /></button></div>
          <Progress />
        </div>
        <div className="sound"><Icon name="vol" /><Range aria-label="Volume" value={music.volume} onChange={(e) => music.setVolume(+e.target.value)} /></div>
      </footer>
    </div>
  );
}

function Shuffle() {
  const { music } = useDesktop();
  return <button className="mode" aria-label="Shuffle" aria-pressed={music.shuffle} onClick={music.toggleShuffle}><Icon name="shuf" /></button>;
}

export function Progress() {
  const { music } = useDesktop();
  const [[at, total], setTime] = useState([0, 0]);
  useEffect(() => { const timer = setInterval(() => setTime(music.time()), 500); return () => clearInterval(timer); }, []);
  const seek = (e) => { const part = e.target.value / 1000; music.seek(part); setTime([part * total, total]); };
  return <div className="time"><span>{clock(at)}</span><Range className="seek" aria-label="Seek" max={1000} value={total ? at / total * 1000 : 0} onChange={seek} /><span>{clock(total)}</span></div>;
}

const Cards = ({ pick, sub }) => <div className="cards">{library.Playlists.map((l) => <button key={l.url || l.name} onClick={() => pick(l)}><Cover src={l.cover} /><b>{l.name}</b><span>{sub(l)}</span></button>)}</div>;
export const More = ({ count, url }) => count > 0 && <Out url={url} className="more">{count.toLocaleString('en-US')} more on Spotify</Out>;

const Home = ({ pick }) => <div className="under homepage"><h1>Good evening</h1><Cards pick={pick} sub={(l) => [...new Set(l.tracks.map((t) => t.artists[0]))].slice(0, 3).join(', ')} /></div>;

const Profile = ({ pick }) => <>
  <div className="hero profile"><Face /><div><span>Profile</span><h1>{spotify.name}</h1><p>{spotify.total.toLocaleString('en-US')} Public {spotify.total === 1 ? 'Playlist' : 'Playlists'}</p></div></div>
  <div className="under homepage"><Out url={spotify.url} className="follow">Follow</Out><h2>Public Playlists</h2><Cards pick={pick} sub={(l) => `By ${l.by}`} /><More count={spotify.total - library.Playlists.length} url={spotify.url} /></div>
</>;

export function List({ list }) {
  const { music } = useDesktop();
  const mine = list.tracks.includes(music.now);
  const count = list.total ?? list.tracks.length; // Spotify's own count: the site has the first 30
  return <>
    <div className="hero"><Cover src={list.cover ?? (list.tracks[0] || tracks[0]).cover} /><div><span>{list.kind}</span><h1>{list.name}</h1><p>{list.by && <>{list.by === spotify.name && <Face />}<b>{list.by}</b> · </>}{count.toLocaleString('en-US')} {count === 1 ? 'song' : 'songs'}</p></div></div>
    <div className="under">
      <div className="bar"><button className="disc green" disabled={!list.tracks.some(playable)} aria-label={`${music.playing && mine ? 'Pause' : 'Play'} ${list.name}`} onClick={() => mine ? music.toggle() : music.play(null, list)}><Icon name={music.playing && mine ? 'pause' : 'play'} /></button><Shuffle />
        <Out url={list.url}>Open in Spotify</Out></div>
      <div className="tr th"><span>#</span><span>Title</span><span>Album</span><Icon name="clock" /></div>
      {list.tracks.map((t, i) => {
        const on = t === music.now;
        return <button key={t.id} disabled={!playable(t)} className={`tr ${on ? 'on' : ''}`} onClick={() => on ? music.toggle() : music.play(t, list)}><span className="n">{on && music.playing ? <Icon name="vol" /> : i + 1}</span><span className="t"><Cover src={t.cover} /><span><b>{t.title}</b>{t.artist}</span></span><span>{t.album}</span><span>{t.length}</span></button>;
      })}
      {!count && <p className="none">No songs found</p>}
      <More count={count - list.tracks.length} url={list.url} />
    </div>
  </>;
}
