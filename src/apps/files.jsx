import { SITE } from '../content.js';
import { openUrl } from '../desktop.js';
import { appIcon, FolderIcon, PaperIcon, PdfIcon } from '../icons.jsx';

// Every folder in Finder. `open` gets the desktop; `go` names another folder.
const link = (url) => (d) => url ? openUrl(url) : d.open('contact');
const portfolio = [
  { name: 'Resume.pdf', icon: <PdfIcon />, kind: 'PDF document', open: (d) => d.open('resume') },
  { name: 'Projects', icon: <FolderIcon />, kind: 'Folder', go: 'Projects' },
  { name: 'Certificates', icon: <FolderIcon />, kind: 'Folder', go: 'Certificates' },
  { name: 'About Me.rtf', icon: <PaperIcon label="RTF" />, kind: 'Rich text', open: (d) => d.open('about') },
  { name: 'Skills.txt', icon: <PaperIcon label="TXT" />, kind: 'Plain text', open: (d) => d.open('skills') },
  { name: 'Contact.vcf', icon: <PaperIcon image={appIcon('contacts')} />, kind: 'Contact card', open: (d) => d.open('contact') },
  { name: 'GitHub.webloc', icon: <PaperIcon image={appIcon('safari')} />, kind: 'Web link', open: link(SITE.contact.github) },
  { name: 'LinkedIn.webloc', icon: <PaperIcon image={appIcon('safari')} />, kind: 'Web link', open: link(SITE.contact.linkedin) },
];

export const places = {
  Recents: portfolio,
  Shared: [],
  Portfolio: portfolio,
  Projects: SITE.projects.map((p) => ({
    name: p.name, kind: p.kind, project: p, open: () => p.url && openUrl(p.url),
    icon: p.image ? <img className="shot" src={p.image} alt={`Screenshot of ${p.name}`} /> : <span className="shot">[Screenshot]</span>,
  })),
  Certificates: SITE.certificates.map((c) => ({ name: c.name, icon: <PdfIcon />, kind: 'Certificate', open: () => c.url && openUrl(c.url) })),
  'iCloud Drive': [],
  'Cave HD': [{ name: 'Night Resume.pdf', icon: <PdfIcon />, kind: 'PDF document', open: (d) => d.open('nightresume') }], // behind a password, see Finder.jsx
  Network: [],
  Trash: SITE.trash.map((t) => ({
    name: t.file,
    icon: t.image ? <img className="picture" src={t.image} alt="" /> : <PaperIcon label="TXT" />,
    kind: t.image ? 'Image' : 'Plain text',
    open: (d) => d.open(`file:${t.file}`),
  })),
};
