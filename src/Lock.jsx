import { SITE } from './content.js';
import { useDesktop } from './desktop.js';
import { useClock } from './MenuBar.jsx';

// The first thing a visitor sees. The whole screen is one button.
export default function Lock({ leaving, unlock }) {
  const now = useClock();
  const { toggles, name } = useDesktop();
  return (
    <button id="lock" className={leaving ? 'leaving' : ''} autoFocus onClick={unlock}>
      <span className="date">{now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
      <span className="time-now">{now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/ [AP]M/, '')}</span>
      <span className="photo initial">{name[0]}</span>
      <b>{toggles.night ? name : SITE.fullName}</b>
      <span className="hint">Click to Unlock</span>
    </button>
  );
}
