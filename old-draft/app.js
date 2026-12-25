const $ = (selector, root = document) => root.querySelector(selector);
const link = (url, label) => (url ? `<a href="${url}" target="_blank" rel="noopener">${label}</a>` : '');

const contactRows = [
  ['Email', SITE.contact.email && `<a href="mailto:${SITE.contact.email}">${SITE.contact.email}</a>`],
  ['GitHub', link(SITE.contact.github, SITE.contact.github)],
  ['LinkedIn', link(SITE.contact.linkedin, SITE.contact.linkedin)],
].filter(([, value]) => value);

const rows = (pairs) => `<dl>${pairs.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;

// dock: which Dock icon a window minimises into, when it has none of its own.
const apps = {
  mac: { title: 'About This Mac', w: 400, h: 330, dock: 'projects', body: `<h2>Mac, matte black</h2>${rows([
    ['Registered to', 'B. W.'],
    ['Serial number', 'DC27-0539'],
    ['Location', 'Below ground floor'],
    ['Uptime', 'Nights only'],
  ])}` },
  about: { title: 'About', w: 560, h: 380, body: `<h2>${SITE.name}</h2><p class="dim">${SITE.role}</p>${SITE.about.map((p) => `<p>${p}</p>`).join('')}` },
  projects: { title: 'Projects', w: 680, h: 460, body: `<ul class="projects">${SITE.projects.map((p) =>
    `<li><h2>${p.name}</h2><p>${p.text}</p><p class="dim">${p.tech}</p>${link(p.url, 'Open project')}</li>`).join('')}</ul>` },
  skills: { title: 'Skills', w: 580, h: 360, cls: 'terminal', body: Object.entries(SITE.skills).map(([group, list]) =>
    `<p><span class="prompt">~ $</span> ls ${group}</p><p>${list.join('&emsp;')}</p>`).join('') },
  resume: { title: 'Résumé', w: 720, h: 620, cls: SITE.resume && 'flush', body: SITE.resume
    ? `<iframe src="${SITE.resume}" title="Résumé"></iframe><p class="bar">${link(SITE.resume, 'Open PDF')}</p>`
    : '<h2>No résumé yet</h2><p>Put the PDF next to index.html and add its file name to content.js.</p>' },
  contact: { title: 'Contact', w: 480, h: 300, body: contactRows.length
    ? `<h2>Get in touch</h2>${rows(contactRows)}`
    : '<h2>No contact details yet</h2><p>Add your email and profile links to content.js.</p>' },
  spotify: { title: 'Spotify', w: 860, h: 540, cls: 'flush spotify', onOpen: openSpotify, onClose: stopSpotify,
    body: '<nav aria-label="Playlists"></nav><iframe title="Spotify player" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>' },
  trash: { title: 'Trash', w: 680, h: 440, body: `<ul class="files">${SITE.trash.map((f, i) =>
    `<li><button ${f.signal ? 'data-signal' : `data-clue="${i}"`}><img src="${f.signal ? 'assets/clues/signal.svg' : f.image || 'assets/icons/textedit.webp'}" class="${f.image ? 'photo' : ''}" alt="">${f.file}</button></li>`).join('')}</ul>` },
  preview: { title: 'Preview', w: 600, h: 500, dock: 'trash', body: '' },
};

/* Windows */

let topZ = 1;
const visibleWindows = () => [...document.querySelectorAll('.window:not([hidden])')];
const dockIcon = (id) => $(`.dock [data-open="${apps[id].dock || id}"]`);

function raise(win) {
  win.style.zIndex = ++topZ;
  for (const w of document.querySelectorAll('.window')) w.classList.toggle('active', w === win);
}

function createWindow(id) {
  const app = apps[id];
  const win = document.createElement('section');
  win.className = `window ${app.cls || ''}`;
  win.id = `win-${id}`;
  win.hidden = true;
  win.tabIndex = -1;
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-labelledby', `title-${id}`);
  win.innerHTML = `<header class="titlebar">
      <button class="light close" data-act="close" aria-label="Close"></button>
      <button class="light min" data-act="minimize" aria-label="Minimize"></button>
      <button class="light zoom" data-act="zoom" aria-label="Zoom"></button>
      <span id="title-${id}">${app.title}</span>
    </header><div class="body">${app.body}</div>`;
  const step = document.querySelectorAll('.window').length % 5 * 26;
  win.style.width = `${app.w}px`;
  win.style.height = `${app.h}px`;
  win.style.left = `${Math.max(8, (innerWidth - app.w) / 2 + step)}px`;
  win.style.top = `${Math.max(40, (innerHeight - app.h) / 2 - 50 + step)}px`;
  win.addEventListener('pointerdown', () => raise(win));
  $('.titlebar', win).addEventListener('pointerdown', (e) => startDrag(e, win));
  $('#windows').append(win);
  return win;
}

function openApp(id, opener) {
  const win = document.getElementById(`win-${id}`) || createWindow(id);
  const wasHidden = win.hidden;
  win.hidden = false;
  win.opener = opener;
  raise(win);
  win.focus({ preventScroll: true });
  dockIcon(id).classList.add('running');
  if (wasHidden) fly(win, id, true);
  apps[id].onOpen?.(win);
  return win;
}

function hide(win) {
  win.hidden = true;
  const next = visibleWindows().sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
  if (next) raise(next);
  (win.opener?.checkVisibility() ? win.opener : next)?.focus({ preventScroll: true });
}

const actions = {
  close(win, id) {
    hide(win);
    apps[id].onClose?.(win);
    if (!visibleWindows().some((w) => dockIcon(w.id.slice(4)) === dockIcon(id))) dockIcon(id).classList.remove('running');
  },
  async minimize(win, id) {
    await fly(win, id, false);
    hide(win);
  },
  zoom: (win) => win.classList.toggle('zoomed'),
};

// Grow out of, or shrink into, the window's Dock icon.
function fly(win, id, opening) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const from = dockIcon(id).getBoundingClientRect();
  const to = win.getBoundingClientRect();
  const x = from.left + from.width / 2 - to.left - to.width / 2;
  const y = from.top + from.height / 2 - to.top - to.height / 2;
  const frames = [{ transform: `translate(${x}px, ${y}px) scale(.08)`, opacity: 0 }, { transform: 'none', opacity: 1 }];
  return win.animate(opening ? frames : frames.reverse(), { duration: 280, easing: 'cubic-bezier(.2, .8, .2, 1)' }).finished;
}

function startDrag(e, win) {
  if (e.button !== 0 || e.target.closest('button') || win.classList.contains('zoomed')) return;
  const bar = e.currentTarget;
  const dx = e.clientX - win.offsetLeft;
  const dy = e.clientY - win.offsetTop;
  bar.setPointerCapture(e.pointerId);
  // Keep part of the title bar on screen so the window can always be dragged back.
  bar.onpointermove = (m) => {
    win.style.left = `${Math.min(innerWidth - 90, Math.max(90 - win.offsetWidth, m.clientX - dx))}px`;
    win.style.top = `${Math.min(innerHeight - 60, Math.max(32, m.clientY - dy))}px`;
  };
  bar.onlostpointercapture = () => { bar.onpointermove = null; };
}

/* Spotify */

const spotifyPath = (url) => url.match(/^https:\/\/open\.spotify\.com\/(?:intl-\w+\/)?((?:playlist|album|track|artist)\/\w+)/)?.[1];

function openSpotify(win) {
  const nav = $('nav', win);
  const frame = $('iframe', win);
  const play = (button) => {
    $('[aria-current]', nav)?.removeAttribute('aria-current');
    button.setAttribute('aria-current', 'true');
    frame.src = `https://open.spotify.com/embed/${button.dataset.path}?theme=0`;
  };
  if (!nav.children.length) {
    for (const url of SITE.playlists) {
      const path = spotifyPath(url);
      if (!path) { console.warn('Not a Spotify link:', url); continue; }
      const button = document.createElement('button');
      const cover = new Image(44, 44);
      const name = document.createElement('span');
      cover.alt = '';
      cover.src = 'assets/icons/spotify.webp';
      name.textContent = 'Playlist';
      button.dataset.path = path;
      button.append(cover, name);
      button.onclick = () => play(button);
      nav.append(button);
      fetch(`https://open.spotify.com/oembed?url=https://open.spotify.com/${path}`)
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`Spotify answered ${r.status}`))))
        .then((info) => {
          name.textContent = info.title;
          if (info.thumbnail_url) cover.src = info.thumbnail_url;
        })
        .catch((err) => console.warn(path, err)); // the generic name and icon stay
    }
  }
  const current = $('[aria-current]', nav) || nav.firstElementChild;
  if (current && !frame.getAttribute('src')) play(current);
}

// Closing stops the music; minimising keeps it playing.
function stopSpotify(win) {
  const old = $('iframe', win);
  const fresh = old.cloneNode();
  fresh.removeAttribute('src');
  old.replaceWith(fresh);
}

/* Trash */

function openClue(clue, opener) {
  const win = openApp('preview', opener);
  $('#title-preview').textContent = clue.file;
  $('.body', win).innerHTML = clue.image
    ? `<figure><img src="${clue.image}" alt="${clue.alt}"><figcaption>${clue.text}</figcaption></figure>`
    : `<pre>${clue.text}</pre>`;
}

function toggleSignal() {
  const night = document.body.classList.toggle('night');
  $('#role').textContent = night ? 'You were asked to stay out of the Trash.' : SITE.role;
  $('#sticky').hidden = night;
}

/* Desktop */

for (const el of document.querySelectorAll('[data-name]')) el.textContent = SITE.name;
document.title = `${SITE.name}'s Mac`;
$('#role').textContent = SITE.role;

document.addEventListener('click', (e) => {
  const button = e.target.closest('button');
  if (!button) return;
  const { open, act, clue } = button.dataset;
  if (open) openApp(open, button);
  if (act) { const win = button.closest('.window'); actions[act](win, win.id.slice(4)); }
  if (clue) openClue(SITE.trash[clue], button);
  if ('signal' in button.dataset) toggleSignal();
});

document.addEventListener('keydown', (e) => {
  const win = $('.window.active:not([hidden])');
  if (e.key === 'Escape' && win) actions.close(win, win.id.slice(4));
});

// Clicks inside an iframe never reach this page, but they do move focus to it.
window.addEventListener('blur', () => {
  const win = document.activeElement?.closest('iframe')?.closest('.window');
  if (win) raise(win);
});

const tick = () => {
  $('#clock').textContent = new Date().toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
};
tick();
setInterval(tick, 5000);
