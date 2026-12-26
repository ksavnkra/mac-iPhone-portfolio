import { useState } from 'react';
import { SITE } from '../content.js';
import { clamp, useDesktop } from '../desktop.js';
import { appIcon, Icon } from '../icons.jsx';
import { Lights, Pill, Search, SideItem, Sidebar, Tool, Toolbar } from '../Window.jsx';

const Facts = ({ rows }) => <dl>{rows.flatMap(([k, v]) => [<dt key={k}>{k}</dt>, <dd key={`${k}-`}>{v}</dd>])}</dl>;

export const specs = [['Chip', 'Black coffee'], ['Memory', 'Never forgets a face'], ['Startup disk', 'Cave HD'], ['Serial number', 'DC27051939'], ['Location', SITE.city]];
export function AboutMac({ id }) {
  const d = useDesktop();
  return (
    <div className="main about">
      <div className="plain" data-drag><Lights id={id} /></div>
      <div className="macbook"><img src="assets/wallpaper.webp" alt="" /></div>
      <h1>{d.name}</h1><p>{SITE.role}, {new Date().getFullYear()}</p>
      <Facts rows={[...specs, ['macOS', 'Golden Gate 27']]} />
      <button className="btn" onClick={() => d.open('about')}>More Info…</button>
      <small>Regular hours: 9 to 5.<br />Other hours: private.</small>
    </div>
  );
}

const job = <><h4>[Job title], [Company]<span>[Years]</span></h4><p>[What you did and what changed because of it.]</p></>;
export function Resume({ id }) {
  if (SITE.resume) return (
    <div className="main">
      <Toolbar id={id} title="Resume.pdf" sub="PDF document"><a className="pill" href={SITE.resume} download aria-label="Download" title="Download"><span><Icon name="dl" /></span></a></Toolbar>
      <iframe src={SITE.resume} title="Resume" />
    </div>
  );
  return (
    <Paper id={id} title="Resume.pdf"><ResumeText /></Paper>
  );
}
export const ResumeText = () => <>
  <h1>{SITE.name}</h1><p>{SITE.role} · [Email] · {SITE.city}</p>
  <h3>Experience</h3>{job}{job}{job}
  <h3>Education</h3><h4>[Degree], [School]<span>[Years]</span></h4><p>[Focus, grade or award.]</p>
  <h3>Skills</h3><h4>[Languages, frameworks, tools]</h4><p>[Your real PDF replaces this whole page.]</p>
</>;

function Paper({ id, title, children }) {
  const [zoom, setZoom] = useState(1);
  const by = (n) => setZoom((z) => clamp(z + n, .55, 2));
  return (
    <div className="main">
      <Toolbar id={id} title={title} sub="Page 1 of 1">
        <Pill><Tool icon="zo" label="Zoom out" onClick={() => by(-.15)} /><Tool icon="zi" label="Zoom in" onClick={() => by(.15)} /></Pill>
        <Pill><Tool icon="dl" label="Download" disabled /></Pill>
      </Toolbar>
      <div className="canvas"><article className="page" style={{ zoom }}>{children}</article></div>
    </div>
  );
}

// The file in Cave HD: the same person, the other job.
export const NightResume = ({ id }) => <Paper id={id} title="Night Resume.pdf"><NightText /></Paper>;
export function NightText() {
  const { open } = useDesktop();
  return (
    <>
      <h1>{SITE.fullName}</h1><p>Batman · Gotham City · Reach me by searchlight</p>
      <h3>Experience</h3>
      <h4>Batman, self-employed<span>Every night</span></h4><p>Founder and only employee. No sick days taken, several hidden.</p>
      <h4>{SITE.fullName}, cover identity<span>Weekdays</span></h4><p>{SITE.role}. Good at it, which helps with the alibi.</p>
      <h3>Cases closed</h3>
      {SITE.projects.map((p, i) => <div key={p.name}><h4>Case {i + 1}: {p.name}<span>{p.year}</span></h4><p>{p.night}</p></div>)}
      <h3>Skills</h3><h4>Night work, rope, leaving mid-conversation</h4><p>Also everything on the daytime resume.</p>
      <h3>References</h3><h4>Alfred, household</h4><p>Jim can confirm too, but only on the roof.</p>
      <p className="hire"><button className="btn blue" onClick={() => open('resume')}>Open the daytime resume</button></p>
    </>
  );
}

// Outside the component, so it runs once and not on every redraw.
const toNewest = (el) => { if (el) el.scrollTop = el.scrollHeight; };
export const Messages = ({ id }) => (
  <>
    <Sidebar id={id}><button className="item who talk" aria-current><span className="photo initial">A</span><span><b>Alfred</b>{SITE.chat.at(-1)[1]}</span></button></Sidebar>
    <div className="main">
      <Toolbar id={id} narrow title="Alfred" />
      <div className="scroll chat" ref={toNewest}>
        {SITE.chat.map(([from, text], i) => text ? <p key={i} className={from === 'K' ? 'mine' : ''}><span className="unseen">{from === 'K' ? SITE.name : 'Alfred'}: </span>{text}</p> : <h3 key={i}>{from}</h3>)}
      </div>
      <div className="write">Only Master {SITE.name} can reply</div>
    </div>
  </>
);

const TextFrame = ({ id, title, children }) => <div className="main"><div className="titlebar" data-drag><Lights id={id} /><h2>{title}</h2></div>{children}</div>;
// preventDefault on press keeps the text selection that the command acts on.
const Format = ({ command, label, children }) => <button aria-label={label} onPointerDown={(e) => e.preventDefault()} onMouseDown={(e) => e.preventDefault()} onClick={() => document.execCommand(command)}>{children}</button>;

export const AboutMe = ({ id }) => (
  <TextFrame id={id} title="About Me.rtf">
    <div className="format"><span className="fake">Helvetica Neue</span><span className="fake">15</span>
      <span className="seg"><Format command="bold" label="Bold"><b>B</b></Format><Format command="italic" label="Italic"><i>I</i></Format><Format command="underline" label="Underline"><u>U</u></Format></span>
      <span className="seg"><Format command="justifyLeft" label="Align left"><Icon name="al" /></Format><Format command="justifyCenter" label="Centre"><Icon name="ac" /></Format><Format command="justifyRight" label="Align right"><Icon name="ar" /></Format></span></div>
    <div className="document" contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label="About me" spellCheck={false}>
      <h1>Hi, I’m {SITE.name}.</h1>{SITE.about.map((p) => <p key={p}>{p}</p>)}
    </div>
  </TextFrame>
);

export const Picture = ({ id, file }) => (
  <div className="main"><Toolbar id={id} title={file.file} sub="Image" /><img className="full" src={file.image} alt={file.alt} /><p className="caption"><span>Description</span>{file.text}</p></div>
);
export const Note = ({ id, file }) => <TextFrame id={id} title={file.file}><pre>{file.text}</pre></TextFrame>;

const { email, github, linkedin } = SITE.contact;
const web = (url, blank) => url ? <a href={url} target="_blank" rel="noopener">{url.replace(/https?:\/\/(www\.)?/, '')}</a> : blank;
export const people = [
  { name: SITE.name, me: true, role: SITE.role, group: 'My Card', rows: [
    ['email', email ? <a href={`mailto:${email}`}>{email}</a> : '[you@example.com]'], ['GitHub', web(github, '[github.com/you]')], ['LinkedIn', web(linkedin, '[linkedin.com/in/you]')],
    ['address', SITE.city], ['note', 'If urgent, look up. Someone will see the light.']] },
  { name: 'Alfred', group: 'A', role: 'Household', rows: [['mobile', 'Always answers'], ['note', 'Do not tell him about the ribs.']] },
  { name: 'Jim', label: 'Jim (roof only)', group: 'J', role: 'Works nights', rows: [['address', 'Roof only'], ['note', 'Turn around mid-sentence and leave. He expects it.']] },
  { name: 'Lucius', label: 'Lucius, Applied Sciences', group: 'L', role: 'Applied Sciences', rows: [['work', 'Basement level'], ['note', 'Never asks what it is for. Send a fruit basket.']] },
];
export function Contacts({ id }) {
  const { name, start } = useDesktop();
  const [person, setPerson] = useState(people[0]);
  const called = (p) => p.me ? name : p.label || p.name;
  return <>
    <Sidebar id={id}>{people.map((p) => <div key={p.group}><h3>{p.group}</h3><button className="item who" aria-current={p === person || undefined} onClick={() => setPerson(p)}><span>{called(p)}</span></button></div>)}</Sidebar>
    <div className="main">
      <div className="toolbar bare" data-drag><span className="narrow"><Lights id={id} /></span></div>
      <div className="card">
        {!person.me ? <span className="photo initial">{person.name[0]}</span> : SITE.photo ? <img className="photo" src={SITE.photo} alt={SITE.name} /> : <span className="photo">[Photo]</span>}
        <h1>{person.me ? name : person.name}</h1><p>{person.role}</p>
        <div className="rounds">
          {[['msg', 'message'], ['phone', 'call'], ['vid', 'video']].map(([icon, label]) => <button key={label} className="round" disabled={icon !== 'msg' || person.name !== 'Alfred'} onClick={() => start('messages')}><span><Icon name={icon} /></span>{label}</button>)}
          {person.me && email ? <a className="round" href={`mailto:${email}`}><span><Icon name="mail" /></span>mail</a> : <button className="round" disabled><span><Icon name="mail" /></span>mail</button>}
        </div>
        <Facts rows={person.rows} />
      </div>
    </div>
  </>;
}

export const skills = [...SITE.skills,
  { name: 'stealthd', kind: 'Not Responding', use: 'Ending conversations', seen: 'Ask the commissioner' },
  { name: 'sleep', kind: 'Suspended', use: 'Rarely used', seen: 'No results' }];
export const kinds = [['Languages', 'Language'], ['Frameworks', 'Framework'], ['Tools', 'Tool']];
export function Skills({ id }) {
  const [kind, setKind] = useState('');
  const [query, setQuery] = useState('');
  const shown = skills.filter((s) => (!kind || s.kind === kind) && Object.values(s).join(' ').toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="main">
      <Toolbar id={id} title="Activity Monitor" sub="All Skills" wraps>
        <div className="pill tabs" role="group" aria-label="Filter">{[['All', ''], ...kinds].map(([label, k]) => <button key={k} aria-pressed={k === kind} onClick={() => setKind(k)}>{label}</button>)}</div>
        <Search value={query} onChange={setQuery} />
      </Toolbar>
      <div className="scroll"><table>
        <thead><tr><th>Skill Name</th><th>Kind</th><th>Used For</th><th>See It In</th></tr></thead>
        <tbody>{shown.map((s) => <tr key={s.name}><td>{s.name}</td><td>{s.kind}</td><td>{s.use}</td><td>{s.seen}</td></tr>)}</tbody>
      </table></div>
      <footer className="load">
        {kinds.map(([label, k]) => <span key={k}>{label}: <b>{SITE.skills.filter((s) => s.kind === k).length}</b></span>)}
        <figure><figcaption>NIGHT LOAD</figcaption><svg viewBox="0 0 210 42" aria-hidden="true"><path d="M0 41V36l20-1 20 2 20-2 18 1 14-9 12-14 14 5 12-13 16 6 14-9 16 7 14-6 20 5v33z" fill="#ff453a" opacity=".35" /><path d="M0 36l20-1 20 2 20-2 18 1 14-9 12-14 14 5 12-13 16 6 14-9 16 7 14-6 20 5" fill="none" stroke="#ff453a" strokeWidth="1.5" /></svg></figure>
      </footer>
    </div>
  );
}

const topics = [
  ['preview', 'Read the resume', 'Choose File, or open Resume.pdf in Finder', 'resume'], ['finder', 'See the projects', 'Choose View', 'projects'], ['spotify', 'Play some music', 'Click Spotify in the Dock', 'spotify'],
  ['siri', 'Ask for it out loud', 'Click Siri in the Dock', 'siri'], ['trash', 'Who owns this Mac?', 'This topic has been moved to the Trash', 'trash']];
export function Guide({ id }) {
  const { start, name } = useDesktop();
  const go = (icon, label, target) => <SideItem icon={icon} label={label} onClick={() => start(target)} />;
  return <>
    <Sidebar id={id}>
      {go('doc', 'Read the resume', 'resume')}
      <h3>Look around</h3>{go('folder', 'See the projects', 'projects')}{go('list', 'Check the skills', 'skills')}{go('play', 'Play some music', 'spotify')}
      <h3>Get in touch</h3>{go('mail', 'Contact', 'contact')}{go('mic', 'Ask Siri', 'siri')}{go('info', 'Who owns this Mac?', 'trash')}
    </Sidebar>
    <div className="main">
      <Toolbar id={id} narrow title="Mac User Guide" />
      <div className="scroll welcome">
        <h1>Welcome to {name}’s Mac</h1><p>Everything on this Mac is open to visitors. Almost everything.</p>
        {topics.map(([icon, title, text, target]) => <button key={target} className="guide" onClick={() => start(target)}><img src={appIcon(icon)} alt="" /><span><b>{title}</b>{text}</span><Icon name="Rr" /></button>)}
      </div>
    </div>
  </>;
}
