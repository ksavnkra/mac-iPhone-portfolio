// Run 'npm run dev' first, then 'npm test'.
import { open, kit, active, place, count } from './chrome.mjs';
const p = await open({ port: 9402, locked: true }); const { ok, text, menu, done } = kit(p); const { click, key, sleep, ev } = p;
await ok('starts locked', `document.querySelector('.hint').textContent==='Click to Unlock' && !!document.querySelector('#dock').closest('[inert]')`);
await click('#lock'); await sleep(700); await ok('click unlocks', `!document.querySelector('#lock') && !document.querySelector('#dock').closest('[inert]')`);
await ok('note on the desktop', `document.querySelector('#sticky').textContent.includes('Are you Batman?')`); await menu('apple','Lock Screen'); await ok('menu locks', `!!document.querySelector('#lock')`); await key('Enter','Enter',13,'\r'); await sleep(700); await ok('Enter unlocks', `!!document.querySelector('#lock')`, false);
await menu('File','Open Resume'); await ok('File opens resume', active, 'resume'); await ok('bar name', `appname.textContent`, 'Preview');
for (const [m,i,id] of [['apple','About This Mac','mac'],['Edit','About Me','about'],['View','Projects in Gallery','finder'],['Go','Contact','contact'],['Window','Skills','skills'],['Help','Mac User Guide','help']]) { await menu(m,i); await ok(m, active, id); }
await ok('7 windows', count, 7);
await click('[data-menu=File]'); const [gx,gy]=await p.at('[data-menu=Go]'); await p.mouse('mouseMoved',gx,gy,{button:'none'}); await sleep(80); await ok('hover switches', `document.querySelector('.menu').getAttribute('aria-label')`, 'Go');
await key('ArrowRight','ArrowRight',39); await key('ArrowDown','ArrowDown',40); await ok('arrows', `document.activeElement.textContent.startsWith('Minimize')`); await key('Escape','Escape',27); await ok('escape', `!!document.querySelector('.menu')`, false); await ok('focus returns', `document.activeElement.dataset.menu`, 'Window');
await menu('Window','Center'); await menu('View','Show or Hide Sidebar'); await ok('sidebar hides', `getComputedStyle(document.querySelector('.win.active .side')).display`, 'none');
await menu('apple','Force Quit'); await sleep(300); await ok('quit', count, 0);
const note = `(()=>{const r=sticky.getBoundingClientRect();return [r.x,r.y,innerWidth-r.right,innerHeight-r.bottom].map(Math.round)})()`; const [nx,ny,nr,nb] = await ev(note); await ok('note is on the right, halfway down', `${nr}<60 && Math.abs(${ny}-${nb})<4`);
await p.mouse('mousePressed',nx+50,ny+50); await p.mouse('mouseMoved',nx-250,ny+90,{buttons:1}); await p.mouse('mouseReleased',nx-250,ny+90); await ok('note drags', `${note}.slice(0,2)`, [nx-300,ny+40]); await p.mouse('mousePressed',nx-200,ny+90); await p.mouse('mouseMoved',5000,-900,{buttons:1}); await p.mouse('mouseReleased',5000,-900); await ok('note stays on screen', `(()=>{const [x,y,r]=${note};return [r,y===bar.offsetHeight]})()`, [0,true]); await click('#sticky button'); await ok('note closes', `!!document.querySelector('#sticky')`, false); await ok('bar name back', `appname.textContent`, 'Finder');
const box = `(()=>{const b=document.querySelector('#selection');return b.hidden?null:[b.offsetLeft,b.offsetTop,b.offsetWidth,b.offsetHeight]})()`;
await p.mouse('mousePressed',700,500); await p.mouse('mouseMoved',500,300,{buttons:1}); await ok('desktop drag draws a box', box, [500,300,200,200]); await p.mouse('mouseMoved',900,0,{buttons:1}); await ok('box follows, stops at the menu bar', box, [700,await ev('bar.offsetHeight'),200,500-await ev('bar.offsetHeight')]); await p.mouse('mouseReleased',900,0); await sleep(60); await ok('box goes on release', box, null);
const sizes = `(()=>{const w=l=>document.querySelector('#dock [aria-label='+l+']').offsetWidth/document.querySelector('#dock hr').offsetHeight;return [w('Contact')>1.5, w('Spotify')>1.2&&w('Spotify')<w('Contact'), w('Trash')<1.1, dock.offsetHeight]})()`; const bar = await ev('dock.offsetHeight');
const [mx,my] = await p.at('#dock [aria-label=Contact]'); await p.mouse('mouseMoved',mx-9,my,{button:'none'}); await p.mouse('mouseMoved',mx,my,{button:'none'}); await sleep(450); await ok('Dock magnifies in a wave, bar height stays', sizes, [true,true,true,bar]);
await ok('pointer still on the same icon', `document.elementFromPoint(${mx},${my}).closest('button').getAttribute('aria-label')`, 'Contact');
await p.mouse('mouseMoved',mx,300,{button:'none'}); await sleep(500); await ok('Dock settles back', `document.querySelector('#dock [aria-label=Contact]').offsetWidth===document.querySelector('#dock hr').offsetHeight && dock.style.translate==='0px'`);
await click('#dock [aria-label=Finder]'); await sleep(600);
const pos = `(()=>{const w=document.querySelector('.win');return [w.offsetLeft,w.offsetTop]})()`; const a = await ev(pos); const [x,y] = await p.at('.toolbar h2');
await p.mouse('mousePressed',x,y); for (let i=1;i<=8;i++) await p.mouse('mouseMoved',x+i*20,y+i*10,{buttons:1}); await p.mouse('mouseReleased',x+160,y+80); await sleep(80); const b = await ev(pos); await ok('no box when dragging a window', box, null); await ok('drag', JSON.stringify([b[0]-a[0],b[1]-a[1]]), [160,80]);
await click('[aria-label=Zoom]'); await sleep(400); await ok('zoom', `document.querySelector('.win').offsetWidth===innerWidth`); await click('.toolbar h2',{count:2}); await sleep(400); await ok('double-click unzooms, keeps place', pos, b);
await click('[aria-label=Close]'); await sleep(300); await ok('close', count, 0); // Keyboard in the menus: Enter opens one, and only a fresh Enter picks an item.
const enter = (type, more = {}) => p.send('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, ...(type === 'keyDown' && { text: '\r' }), ...more });
const menuState = `[!!document.querySelector('.menu'), document.activeElement.getAttribute('role'), document.querySelectorAll('#windows .win').length]`;
const before = await p.ev(`document.querySelectorAll('#windows .win').length`);
await p.ev(`document.querySelector('[data-menu=Help]').focus()`);
await enter('keyDown'); await p.sleep(80); await enter('keyDown', { autoRepeat: true }); await enter('keyDown', { autoRepeat: true }); await enter('keyUp'); await p.sleep(400);
await ok('holding Enter only opens the menu', menuState, [true, 'menuitem', before]);
await p.key(' ', 'Space', 32, ' '); await p.sleep(400);
await ok('Space picks nothing', menuState, [true, 'menuitem', before]);
await p.key('Enter', 'Enter', 13, '\r'); await p.sleep(600);
await ok('Enter picks the item', `[!!document.querySelector('.menu'), !!document.querySelector('.win[data-id=help]')]`, [false, true]);
await ok('search engines get the full name, and no placeholders', `(()=>{const [site, page]=JSON.parse(document.querySelector('[type="application/ld+json"]').textContent)['@graph'];return [document.title.startsWith('Keshav Nakra'), site.name, page.mainEntity.name, document.querySelector('[rel=canonical]').href, /\\[[A-Z]/.test(document.head.innerHTML.replace(/<style[^]*?<\\/style>/g, ''))]})()`, [true, 'Keshav Nakra', 'Keshav Nakra', 'https://www.n4kr4.in/', false]);
done();
