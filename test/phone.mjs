// Run 'npm run dev' first, then 'npm test'. The Mac on a small touch screen, or in half of a tablet's with 'node test/phone.mjs sideways'.
import { open, kit } from './chrome.mjs';
const sideways = process.argv[2] === 'sideways'; const [w, h] = sideways ? [667, 330] : [620, 844];
const p = await open({ w, h, mobile: true, screen: 800, port: sideways ? 9406 : 9405 }); const { ok, menu, done } = kit(p); const { ev, sleep, send, at } = p;
const touch = async (type, x, y) => { await send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); await sleep(30); };
const tap = async (sel) => { const [x, y] = await at(sel); await touch('touchStart', x, y); await touch('touchEnd'); await sleep(500); };
const [nx, ny] = await ev(`(()=>{const r=sticky.getBoundingClientRect();return [r.x,r.y]})()`);
await touch('touchStart', nx + 60, ny + 80); for (let i = 1; i <= 8; i++) await touch('touchMove', nx + 60 - i * 15, ny + 80 + i * 5); await touch('touchEnd');
await ok('a finger drags the note', `(()=>{const r=sticky.getBoundingClientRect();return [Math.round(r.x-${nx}),Math.round(r.y-${ny})]})()`, [-120, 40]);
const fits = `(()=>{const w=document.querySelector('.win.active'), r=w.getBoundingClientRect(), d=dock.getBoundingClientRect();return [r.width===innerWidth, r.bottom<=d.top+1, r.height>innerHeight*.7, [...w.querySelectorAll('.toolbar button,.toolbar .pill')].every(e=>e.getBoundingClientRect().right<=innerWidth)]})()`;
for (const [m, i] of [['View', 'Projects in Gallery'], ['Window', 'Skills'], ['File', 'Open Resume']]) { await menu(m, i); await ok(`${i} fills the screen above the Dock`, fits, [true, true, true, true]); }
await menu('View', 'Projects in Gallery'); await ok('thumbnails sit below the picture', `document.querySelector('.big .shot').getBoundingClientRect().bottom<=document.querySelector('.film').getBoundingClientRect().top`);
await ok('typing does not zoom the page', `[...document.querySelectorAll('input:not([type=range])')].every(i=>parseFloat(getComputedStyle(i).fontSize)>=16)`);
await tap('.win.active .narrow [aria-label=Close]'); await ok('one tap closes a window', `!!document.querySelector('.win[data-id=finder]')`, false); await menu('Go', 'Portfolio'); await ev(`[...document.querySelectorAll('.win.active .file')].find(f=>f.textContent.includes('About Me')).id='tapme'`); await tap('#tapme'); await ok('one tap opens a file', `document.querySelector('.win.active').dataset.id`, 'about');
await ok('no sideways scrolling', `document.documentElement.scrollWidth<=innerWidth`);
done();
