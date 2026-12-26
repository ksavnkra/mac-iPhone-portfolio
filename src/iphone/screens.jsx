import { useEffect, useRef } from 'react';
import { places } from '../apps/files.jsx';
import { CaveLock, LinkButton, share } from '../apps/Finder.jsx';
import { kinds, NightText, people, ResumeText, skills, specs } from '../apps/small.jsx';
import { SITE } from '../content.js';
import { useDesktop } from '../desktop.js';
import { Icon } from '../icons.jsx';
import { events, useClock } from '../MenuBar.jsx';
import Spotify from './Spotify.jsx';

// A screen's name is its app, or a kind of page and which one, such as 'project:0'.
const owner = { nightresume: 'files', place: 'files', file: 'files', project: 'projects', photo: 'photos', person: 'contact' };
export const appOf = (at) => { const [kind] = at.split(':'); return owner[kind] || kind; };
const photos = SITE.trash.filter((t) => t.image);

export function Screen({ at }) {
  const [kind] = at.split(':');
  const which = at.slice(kind.length + 1);
  if (kind === 'file' && photos.some((p) => p.file === which)) return <Photo key={at} file={which} />;
  const Body = screens[kind];
  return <Body key={kind === 'spotify' ? kind : at} which={which} />;
}

// The title is big at the top and small in the bar once that has scrolled away.
function Page({ title, large = true, right, className = '', children }) {
  const { back } = useDesktop();
  const bar = back || right || !large;
  return (
    <div className={`view ${className}`}>
      {bar && <header className={`nav ${large ? 'late' : ''}`}>{back ? <button className="round-btn" aria-label="Back" onClick={() => history.back()}><Icon name="L" /></button> : <i />}<b aria-hidden={large || undefined}>{title}</b>{right || <i />}</header>}
      {large && <h1 className="large">{title}</h1>}
      {children}
    </div>
  );
}
const Group = ({ title, className = '', children }) => <>{title && <h2 className="over">{title}</h2>}<div className={`group ${className}`}>{children}</div></>;
const Row = ({ icon, label, sub, value, onClick, children }) => {
  const Box = onClick ? 'button' : 'div';
  return <Box className="li" onClick={onClick}>{icon}<span className="grow">{sub ? <><b>{label}</b><small>{sub}</small></> : label}</span>{value && <span className="dim">{value}</span>}{children}{onClick && <Icon name="Rr" />}</Box>;
};
const shot = (p) => p.image ? <img className="shot" src={p.image} alt={`Screenshot of ${p.name}`} /> : <span className="shot">[Screenshot]</span>;

// Safari shows only the first page of a PDF inside another page, so there is also a button that opens it on its own.
const Resume = () => SITE.resume
  ? <Page title="Resume.pdf" large={false} right={<a className="btn blue" href={SITE.resume} target="_blank" rel="noopener">Open</a>}><iframe src={SITE.resume} title="Resume" /></Page>
  : <Page title="Resume.pdf" large={false}><article className="page"><ResumeText /></article></Page>;
const Night = () => <Page title="Night Resume.pdf" large={false}><article className="page"><NightText /></article></Page>;

function Projects() {
  const { open } = useDesktop();
  return <Page title="Projects">{SITE.projects.map((p, i) => (
    <button key={p.name} className="proj" onClick={() => open(`project:${i}`)}>{shot(p)}<span className="li"><span className="grow"><b>{p.name}</b><small>{p.text}</small></span><span className="btn">View</span></span></button>
  ))}</Page>;
}
function Project({ which }) {
  const p = SITE.projects[which];
  return (
    <Page title={p.name} large={false} className="project">
      <div className="head">{p.image ? <img src={p.image} alt="" /> : <i>{+which + 1}</i>}<div><h1>{p.name}</h1><p>{p.kind}</p><div className="actions"><LinkButton label="Open" url={p.url} className="blue" /><LinkButton label="View Code" url={p.code} /></div></div></div>
      <dl className="facts">{[['Year', p.year], ['Made with', p.tools], ['Last opened', 'Tonight']].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      {shot(p)}<p className="text">{p.text}</p>
    </Page>
  );
}

function About() {
  const d = useDesktop();
  const now = useClock();
  return (
    <Page title="" large={false} className="notes" right={<button className="round-btn" aria-label="Share this portfolio" onClick={() => share(d)}><Icon name="share" /></button>}>
      <small>{now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} at 4:02 PM</small><h1>Hi, I’m {SITE.name}.</h1>{SITE.about.map((p) => <p key={p}>{p}</p>)}
    </Page>
  );
}

const Letter = ({ of }) => <span className="photo initial">{of[0]}</span>;
function Contact({ which = 0 }) {
  const { name, open } = useDesktop();
  const p = people[+which];
  const called = p.me ? name : p.name;
  const email = p.me && SITE.contact.email;
  return (
    <Page title={called} large={false} className="contact">
      {p.me && SITE.photo ? <img className="photo" src={SITE.photo} alt={SITE.name} /> : <Letter of={called} />}
      <h1>{called}</h1><p>{p.role}</p>
      <div className="acts">
        <button disabled={p.name !== 'Alfred'} onClick={() => open('messages')}><Icon name="msg" />message</button><button disabled><Icon name="phone" />call</button><button disabled><Icon name="vid" />video</button>
        {email ? <a href={`mailto:${email}`}><Icon name="mail" />mail</a> : <button disabled><Icon name="mail" />mail</button>}
      </div>
      <Group className="two">{p.rows.map(([k, v]) => <div key={k} className="li"><span className="grow"><small>{k}</small>{v}</span></div>)}</Group>
      {p.me && <Group title="Other contacts">{people.slice(1).map((o, i) => <Row key={o.name} icon={<Letter of={o.name} />} label={o.label || o.name} onClick={() => open(`person:${i + 1}`)} />)}</Group>}
    </Page>
  );
}

const Skills = () => (
  <Page title="Skills">{[...kinds, ['Running in the background', null]].map(([title, kind]) => (
    <Group key={title} title={title}>{skills.filter((s) => kind ? s.kind === kind : !kinds.some(([, k]) => k === s.kind)).map((s) => <Row key={s.name} label={s.name} sub={s.use} value={s.seen} />)}</Group>
  ))}</Page>
);
const Certificates = () => <Page title="Certificates"><Group>{SITE.certificates.map((c) => <Row key={c.name} label={c.name}><LinkButton label="View" url={c.url} /></Row>)}</Group></Page>;

function Messages() {
  const { back } = useDesktop();
  const end = useRef(null);
  useEffect(() => { end.current.scrollTop = end.current.scrollHeight; }, []);
  return (
    <div className="view talkto">
      <header>{back && <button className="round-btn" aria-label="Back" onClick={() => history.back()}><Icon name="L" /></button>}<Letter of="Alfred" /><h1>Alfred</h1></header>
      <div className="scroll chat" ref={end}>{SITE.chat.map(([from, text], i) => text ? <p key={i} className={from === 'K' ? 'mine' : ''}><span className="unseen">{from === 'K' ? SITE.name : 'Alfred'}: </span>{text.replace('the Trash', 'Recently Deleted')}</p> : <h3 key={i}>{from}</h3>)}</div>
      <div className="write">Only Master {SITE.name} can reply</div>
    </div>
  );
}

function Photos() {
  const { open } = useDesktop();
  return <Page title="Photos"><p className="under-title">{photos.length} photos. All supposed to be deleted.</p><div className="photos">{photos.map((p) => <button key={p.file} aria-label={p.alt} onClick={() => open(`photo:${p.file}`)}><img src={p.image} alt="" /></button>)}</div></Page>;
}
// All of them side by side, so a swipe shows the next one.
function Photo({ file, which = file }) {
  const strip = useRef(null);
  useEffect(() => { strip.current.scrollLeft = photos.findIndex((p) => p.file === which) * strip.current.clientWidth; }, []);
  return <Page title="" large={false} className="viewer"><div className="strip-x" ref={strip}>{photos.map((p) => <figure key={p.file}><img src={p.image} alt={p.alt} /><figcaption><b>{p.file}</b>{p.text}</figcaption></figure>)}</div></Page>;
}
const TextFile = ({ which }) => <Page title={which} large={false}><pre>{SITE.trash.find((t) => t.file === which).text}</pre></Page>;

function FileRows({ place }) {
  const d = useDesktop();
  return <Group className="docs">{places[place].map((f) => <Row key={f.name} icon={<span className="pic">{f.icon}</span>} label={f.name} onClick={() => f.go ? d.finderGo(f.go) : f.open(d)} />)}</Group>;
}
function Files() {
  const { finderGo } = useDesktop();
  return (
    <Page title="Browse">
      <Group title="Locations" className="blue-icons">{[['cloud', 'Portfolio', 'Portfolio'], ['lock', 'Cave HD', 'Cave HD'], ['trash', 'Recently Deleted', 'Trash']].map(([icon, label, place]) => <Row key={place} icon={<Icon name={icon} />} label={label} onClick={() => finderGo(place)} />)}</Group>
      <h2 className="over">Portfolio</h2><FileRows place="Portfolio" />
    </Page>
  );
}
function Place({ which }) {
  const { finder } = useDesktop();
  const locked = which === 'Cave HD' && !finder.cave;
  return <Page title={which === 'Trash' ? 'Recently Deleted' : which} large={!locked}>{locked ? <CaveLock /> : <FileRows place={which} />}</Page>;
}

function Calendar() {
  const now = useClock();
  return <Page title={now.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}>{events.map(([who, color, list]) => <Group key={who} title={who}>{list.map(([title, text]) => <Row key={title} icon={<i className="bar" style={{ background: color }} />} label={title} sub={text} />)}</Group>)}</Page>;
}

function Settings() {
  const { name, toggles, start } = useDesktop();
  const row = (icon, label, value) => <Row icon={<Icon name={icon} />} label={label} value={value} />;
  return (
    <Page title="Settings">
      <Group className={toggles.night ? 'owner night' : 'owner'}><Row icon={<Letter of={name} />} label={name} sub={toggles.night ? 'Cave Account, Night Mode and more' : 'Regular hours: 9 to 5. Other hours: private.'} /></Group>
      <Group className="blue-icons"><Row icon={<Icon name="bat" />} label="Night Mode"><button className="switch" role="switch" aria-label="Night Mode" aria-checked={toggles.night} onClick={() => start(toggles.night ? 'day' : 'night')} /></Row>{row('wifi', 'Wi-Fi', 'Cave_5G')}{row('moon', 'Do Not Disturb', 'Until sunrise')}</Group>
      <Group title="About this iPhone">{specs.map(([k, v]) => <Row key={k} label={k} value={v} />)}</Group>
      <Group><Row label="Lock iPhone" onClick={() => start('lock')} /></Group>
    </Page>
  );
}

const screens = {
  resume: Resume, nightresume: Night, projects: Projects, project: Project, about: About, contact: Contact, person: Contact, skills: Skills, certificates: Certificates,
  messages: Messages, spotify: Spotify, photos: Photos, photo: Photo, files: Files, place: Place, file: TextFile, calendar: Calendar, settings: Settings,
};
