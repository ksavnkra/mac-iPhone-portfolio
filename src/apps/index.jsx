import { SITE } from '../content.js';
import Finder from './Finder.jsx';
import Spotify from './Spotify.jsx';
import { AboutMac, AboutMe, Contacts, Guide, Messages, NightResume, Note, Picture, Resume, Skills } from './small.jsx';

// Sizes are in the 1280 x 720 design's pixels.
export const apps = {
  finder: { app: 'Finder', icon: 'finder', w: 960, h: 540, Body: Finder },
  mac: { app: 'Finder', icon: 'finder', title: 'About This Mac', w: 290, h: 470, fixed: true, Body: AboutMac },
  resume: { app: 'Preview', icon: 'preview', title: 'Resume', w: 800, h: 596, Body: Resume },
  nightresume: { app: 'Preview', icon: 'preview', title: 'Night Resume', w: 800, h: 596, Body: NightResume },
  messages: { app: 'Messages', icon: 'messages', title: 'Messages', w: 780, h: 520, Body: Messages },
  about: { app: 'TextEdit', icon: 'textedit', title: 'About Me', w: 660, h: 410, Body: AboutMe },
  contact: { app: 'Contacts', icon: 'contacts', title: 'Contact', w: 780, h: 500, Body: Contacts },
  skills: { app: 'Activity Monitor', icon: 'activity-monitor', title: 'Skills', w: 820, h: 470, Body: Skills },
  help: { app: 'Tips', icon: 'tips', title: 'Mac User Guide', w: 860, h: 540, Body: Guide },
  spotify: { app: 'Spotify', icon: 'spotify', title: 'Spotify', w: 1180, h: 610, className: 'spotify', Body: Spotify },
};
for (const file of SITE.trash) {
  if (file.image) apps[`file:${file.file}`] = { app: 'Preview', icon: 'preview', title: file.file, w: 600, h: 486, file, Body: Picture };
  else if (file.text) apps[`file:${file.file}`] = { app: 'TextEdit', icon: 'textedit', title: file.file, w: 430, h: 280, file, Body: Note };
}
