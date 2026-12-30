// Run 'npm run dev' first, then 'npm test'. The view that only an iPhone gets, driven with real touches.
import { open, kit } from './chrome.mjs';
const p = await open({ w: 393, h: 714, mobile: true, locked: true, iphone: true, port: 9407 }); const { ok, done } = kit(p); const { ev, sleep, send } = p;
const touch = async (type, x, y) => { await send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); await sleep(16); };
const at = (sel, text = '') => ev(`(()=>{const e=[...document.querySelectorAll(${JSON.stringify(sel)})].find(x=>!x.closest('[inert]')&&x.textContent.includes(${JSON.stringify(text)}));if(!e)throw Error('missing '+${JSON.stringify(sel + ' ' + text)});e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
const tap = async (sel, text) => { const [x, y] = await at(sel, text); await touch('touchStart', x, y); await touch('touchEnd'); await sleep(650); };
const swipe = async (x, y, up) => { await touch('touchStart', x, y); for (let i = 1; i <= 8; i++) await touch('touchMove', x, y - up * i / 8); await touch('touchEnd'); await sleep(750); };
const here = `document.querySelector('.app h1,.app .nav b')?.textContent ?? (document.querySelector('.lock') ? 'locked' : 'home')`;

await ok('an iPhone, not a Mac', `[document.title, !!document.querySelector('#dock')]`, ['Keshav Nakra | Keshav’s iPhone', false]);
await ok('the name is the heading Google reads', `[...document.querySelectorAll('h1')].map(h=>h.textContent)`, ['Keshav Nakra']);
await swipe(196, 400, 40); await ok('a short swipe does not unlock', here, 'locked');
await tap('[aria-label=Torch]'); await ok('the torch lights the signal', `document.querySelector('.phone').classList.contains('lit')`); await tap('.when'); await ok('and off, still locked', `[document.querySelector('.phone').classList.contains('lit'), ${here}]`, [false, 'locked']);
await swipe(196, 640, 300); await ok('swipe up unlocks', here, 'home');

await tap('[data-app=projects]'); await ok('tap opens an app', here, 'Projects'); await tap('.proj'); await ok('and a page in it', here, '[Project one]');
await tap('[aria-label=Back]'); await ok('back button', here, 'Projects'); await tap('.proj'); await ev('history.back()'); await sleep(650); await ok('the browser’s own back does the same', here, 'Projects');
await swipe(196, 703, 30); await ok('a short swipe stays in the app', here, 'Projects'); await tap('.proj'); await swipe(196, 703, 250); await ok('swipe up goes home from any depth', here, 'home');
await tap('[data-app=skills]'); await ev(`document.querySelector('.homebar').click();document.querySelector('.homebar').click()`); await sleep(750); await ok('two taps on the home bar stay on the site', `[${here}, history.state.n]`, ['home', 0]);

await tap('[data-app=messages]'); await ok('reading clears the badge', `!!document.querySelector('.badge')`, false); await ok('the clue names the right folder', `document.querySelector('.chat').textContent.includes('The receipt is in Recently Deleted.')`); await tap('.homebar');
await tap('[data-app=files]'); await tap('.li', 'Recently Deleted'); await tap('.li', 'receipt.txt'); await ok('the receipt is there', `document.querySelector('.app pre').textContent.includes('Shark repellent, 1 can')`); await tap('[aria-label=Back]'); await tap('[aria-label=Back]');
await tap('.li', 'Cave HD'); await tap('.cave input'); await p.type('shark repellent'); await tap('.cave .btn.blue'); await tap('.li', 'Night Resume.pdf'); await ok('the password opens the night resume', here, 'Night Resume.pdf'); await tap('.homebar');

await tap('[data-app=photos]'); await tap('.photos button'); await ev(`document.querySelector('.strip-x').scrollBy({left:393,behavior:'instant'})`); await sleep(300); await ok('photos swipe one at a time', `document.querySelector('.strip-x').scrollLeft`, 393); await tap('.homebar');
await tap('[data-app=settings]'); await tap('.switch'); await ok('Night Mode renames the owner', `document.querySelector('.owner b').textContent`, 'Batman'); await tap('.switch'); await tap('.li', 'Lock iPhone'); await ok('locks', `[!!document.querySelector('.lock'), !!document.querySelector('.app')]`, [true, false]); await tap('.open'); await ok('a tap unlocks too', here, 'home');

await tap('.search'); for (let i = 0; i < 3; i++) { await p.type('are you batman'); await p.key('Enter', 'Enter', 13, '\r'); await sleep(100); }
await ok('Siri gives in on the third ask', `document.querySelector('.reply').textContent`, 'Fine. Keshav Nakra is Batman. Please still hire him.'); await p.type('open the resume'); await p.key('Enter', 'Enter', 13, '\r'); await sleep(1500); await ok('and opens apps', here, 'Resume.pdf'); await tap('.homebar');

await tap('[data-app=spotify]'); await sleep(1500); await tap('.tiles button'); await tap('button.tr'); await sleep(2500);
await ok('the player is in full view while a song is on', `(()=>{const r=document.querySelector('.screen').getBoundingClientRect(), i=document.querySelector('.screen iframe');return [r.width>=200, r.height>=200, r.bottom<innerHeight, !!i, document.querySelector('.about-now b').textContent]})()`, [true, true, true, true, 'Let It Happen']);
await ev(`(window.f=document.querySelector('.screen iframe'), 1)`); await tap('[aria-label=Back]'); await tap('.tabs-bar button', 'Your Library'); await ok('and stays there while browsing', `[document.querySelector('.screen iframe')===window.f, !!document.querySelector('.playing:not(.idle)')]`, [true, true]);
await tap('.homebar');
const floats = `(()=>{const i=document.querySelector('.pip iframe'), r=i?.getBoundingClientRect();return [i===window.f, r?.width>=200, r?.height>=200, r?.right<=innerWidth && r?.bottom<=innerHeight, r && [...document.querySelectorAll(document.querySelector('.app:not(.pip)') ? '.view' : '.home button,.siri form')].filter(e=>getComputedStyle(e).visibility==='visible').every(e=>{const b=e.getBoundingClientRect();return !b.width||b.right<=r.left||b.left>=r.right||b.bottom<=r.top||b.top>=r.bottom})]})()`;
const moved = `new Promise(r=>{const now=()=>document.querySelector('.playing .time span').textContent, t=now();setTimeout(()=>r([document.querySelector('.playing .disc.white').getAttribute('aria-label'), now()!==t]),2500)})`;
await ok('the song keeps playing', moved, ['Pause', true]); await ok('the song goes along to the Home Screen and covers nothing', floats, [true, true, true, true, true]);
await tap('[data-app=siri]'); await ok('nor Siri', floats, [true, true, true, true, true]); await ev(`document.querySelector('.siri-back').click()`);
await tap('[data-app=projects]'); await ok('and into other apps', floats, [true, true, true, true, true]); await tap('.app:not(.pip) .homebar');
await tap('[data-app=spotify]'); await ok('the same player is back in Spotify', `[document.querySelector('.playing iframe')===window.f, !!document.querySelector('.pip')]`, [true, false]); await swipe(196, 703, 250); await ok('swiping home leaves it in place too', floats, [true, true, true, true, true]);
await tap('.stop'); await ok('and it can be stopped', `[!!document.querySelector('.pip'), document.querySelectorAll('iframe').length]`, [false, 0]);
await ok('no sideways scrolling', `document.documentElement.scrollWidth<=innerWidth`);

// Everyone else: the width decides, and changing it changes over.
const size = async (width, height, mobile, agent = 'Mozilla/5.0 (X11; Linux x86_64) Chrome/150.0') => { await send('Emulation.setUserAgentOverride', { userAgent: agent }); await send('Emulation.setTouchEmulationEnabled', { enabled: mobile }); await send('Emulation.setDeviceMetricsOverride', { width, height, screenWidth: width, screenHeight: height, deviceScaleFactor: 1, mobile }); await sleep(1500); };
await size(1200, 800, false); await send('Page.reload'); await sleep(1500); await ok('a wide window is the Mac', `!!document.querySelector('#dock')`);
await size(500, 800, false); await ok('made narrow, it becomes the iPhone', `[document.title, !!document.querySelector('#dock')]`, ['Keshav Nakra | Keshav’s iPhone', false]);
await size(1200, 800, false); await ok('made wide, the Mac again', `!!document.querySelector('#dock')`);
await size(412, 780, true); await ok('another phone gets the iPhone', `document.title`, 'Keshav Nakra | Keshav’s iPhone'); await size(860, 360, true); await ok('sideways too', `document.title`, 'Keshav Nakra | Keshav’s iPhone');
done();
