import { useEffect, useRef, useState } from 'react';
import { SITE } from './content.js';
import { useDesktop } from './desktop.js';
import { appIcon, Icon } from './icons.jsx';

// First match wins. The last part is what to start, or a function of the desktop.
const secret = 'I can’t discuss that. I can open the resume, which leaves out the nights.';
const denials = [secret, 'I still can’t discuss that. Please stop asking, he can hear you.', `Fine. ${SITE.fullName} is Batman. Please still hire him.`];
let asked = 0; // kept while Siri is closed, so asking three times works
const commands = [
  [/\boff\b.*(night|batman) mode|(night|batman) mode.*\boff\b/i, `Good morning, ${SITE.name}.`, 'day'],
  [/(night|batman) mode/i, 'Good evening, Batman.', 'night'],
  [/cave|password/i, 'Alfred changed the password. Ask him.', 'messages'],
  [/are you batman|who (are|is) (you|batman)|batman|owns this mac/i, secret],
  [/resume|résumé|\bcv\b/i, 'Here’s the resume.', 'resume'],
  [/project|portfolio|work/i, 'Here are the projects.', 'projects'],
  [/message|alfred/i, 'He writes a lot.', 'messages'],
  [/pause|stop/i, 'Paused.', (d) => d.music.pause()],
  [/next|skip/i, 'Skipping.', (d) => d.music.skip(1)],
  [/music|song|play|spotify/i, 'Playing your music. Something dark, I assume.', (d) => { d.open('spotify'); if (!d.music.playing) d.music.toggle(); }],
  [/contact|email|e-mail|reach|hire|linkedin|github/i, 'Here’s how to get in touch.', 'contact'],
  [/skill|language|framework|tool/i, 'Here are the skills.', 'skills'],
  [/trash|bin|clue|secret|delete/i, 'You didn’t get this from me.', 'trash'],
  [/certificate/i, 'Here are the certificates.', 'certificates'],
  [/about|yourself|bio/i, 'Here’s the short version.', 'about'],
  [/help|what can/i, 'Try the guide.', 'help'],
  [/light|signal/i, 'Turning it on.', 'signal'],
  [/close|quit/i, 'Closing everything.', 'quit'],
];
const unknown = [null, 'I don’t know that one. Try “Open the resume” or “Show me the projects”.'];
const suggestions = [['finder', 'Show me the projects'], ['spotify', 'Play some music'], ['contacts', 'How do I contact you?'], ['trash', 'What’s in the Trash?'], ['siri', 'Are you Batman?']];
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

export default function Siri({ listen: listenNow }) {
  const d = useDesktop();
  const latest = useRef(d);
  latest.current = d;
  const [text, setText] = useState('');
  const [hint, setHint] = useState('Search or Ask');
  const [hearing, setHearing] = useState(false);
  const [said, setSaid] = useState(null); // { question, reply }
  const ear = useRef(null);
  const timer = useRef(0);
  const input = useRef(null);

  const answer = (question, aloud) => {
    let [, reply, action] = commands.find(([pattern]) => pattern.test(question)) || unknown;
    if (d.phone && action === 'help') [reply, action] = ['Everything is on the Home Screen.', 'home'];
    if (reply === secret) reply = denials[Math.min(asked++, 2)];
    setSaid({ question, reply });
    setText('');
    setHint('Ask a follow-up');
    if (aloud && 'speechSynthesis' in window) speechSynthesis.speak(new SpeechSynthesisUtterance(reply));
    clearTimeout(timer.current);
    if (action) timer.current = setTimeout(() => {
      latest.current.setPanel(null);
      typeof action === 'function' ? action(latest.current) : latest.current.start(action);
    }, aloud ? 1100 : 700);
  };

  const listen = () => {
    if (ear.current) return ear.current.stop();
    const mic = ear.current = new Recognition();
    let heard = '';
    mic.lang = 'en-US';
    mic.interimResults = true;
    mic.onresult = (e) => { heard = [...e.results].map((r) => r[0].transcript).join(''); setText(heard); };
    mic.onerror = (e) => { if (e.error !== 'no-speech' && e.error !== 'aborted') setHint('I can’t hear you here. Type instead.'); };
    mic.onend = () => {
      if (ear.current !== mic) return; // closed while listening
      ear.current = null;
      setHearing(false);
      setHint((h) => h === 'Listening…' ? 'Search or Ask' : h);
      if (heard) answer(heard, true);
    };
    setHearing(true);
    setHint('Listening…');
    mic.start();
  };

  useEffect(() => {
    if (!d.phone || !listenNow) input.current.focus(); // on a phone this opens the keyboard
    if (listenNow && Recognition) listen();
    return () => { clearTimeout(timer.current); const mic = ear.current; ear.current = null; mic?.abort(); };
  }, []);

  return (
    <div className={`siri panel ${listenNow || hearing ? 'glow' : ''} ${hearing ? 'hearing' : ''}`} role="dialog" aria-label="Siri">
      <form className="glass" onSubmit={(e) => { e.preventDefault(); if (text.trim()) answer(text.trim()); }}>
        <img src={appIcon('siri')} alt="" /><input ref={input} type="text" placeholder={hint} aria-label="Search or ask Siri" autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} />
        {Recognition && <button type="button" className="mic" aria-label="Speak" aria-pressed={hearing} onClick={listen}><Icon name="mic" /></button>}
      </form>
      <div className="glass answer" aria-live="polite">
        {said ? <><p className="asked"><span>{said.question}</span></p><p className="reply">{said.reply}</p>{denials.includes(said.reply) && <button className="btn blue" onClick={() => { d.setPanel(null); d.open('resume'); }}>Open Resume</button>}</>
          : <><h3>Try asking Siri</h3>{(d.phone ? suggestions.map(([icon, ask]) => [icon, ask.replace('the Trash', 'Recently Deleted')]) : suggestions).map(([icon, ask]) => <button key={ask} onClick={() => answer(ask)}><img src={appIcon(icon)} alt="" />{ask}</button>)}</>}
      </div>
    </div>
  );
}
