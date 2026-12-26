// The Spotify window: the profile, the playlists, and songs that play from YouTube or from a preview.
import { readFileSync } from 'node:fs';
import { open, kit, count } from './chrome.mjs';
import { handmade } from '../scripts/spotify.mjs';
const data = JSON.parse(readFileSync(new URL('../src/spotify.json', import.meta.url)));
const sound = (id) => data.songs[id].youtube ? 'full' : data.songs[id].preview ? 'clip' : 'none';
const p = await open({ port: 9404 }); const { ok, text, done } = kit(p); const { click, ev, sleep } = p;
// The preview player is not on the page, so note it when it is told to play.
await ev(`{ const { play } = HTMLMediaElement.prototype; HTMLMediaElement.prototype.play = function () { window.clip = this; return play.call(this); }; }`);
const until = async (name, expr, seconds = 12) => { for (let i = 0; i < seconds * 5 && !await ev(expr); i++) await sleep(200); await ok(name, `!!(${expr})`); };
const at = (n) => `document.querySelectorAll('button.tr')[${n}]`;
const press = async (n) => { await ev(`${at(n)}.scrollIntoView({block:'center'})`); await click(await ev(`(()=>{const r=${at(n)}.getBoundingClientRect();return [r.x+99,r.y+r.height/2]})()`)); };

await click('#dock [aria-label=Spotify]'); await sleep(700);
await ok('opens on the profile', `[document.querySelector('.hero h1').textContent, document.querySelectorAll('.cards button').length]`, [data.name, data.playlists.length]);
await until('pictures load', `[...document.querySelectorAll('.shell .face img, .library .cover')].slice(0, 6).every((i) => i.naturalWidth)`);
await click('.shell [aria-label=Home]'); await ok('home', `document.querySelector('.homepage h1').textContent`, 'Good evening');
await click('.me'); await ok('picture opens the profile', `document.querySelector('.hero span + h1, .hero h1').textContent`, data.name);

const names = JSON.stringify(handmade({ playlists: [{ name: 'mine', url: '' }, { name: 'now on Spotify', url: '' }, { name: 'gone', url: 'link' }] }, [{ name: 'now on Spotify', url: 'link' }]).map((l) => l.name));
await ok('importing again keeps playlists made for the site', names, ['mine']);

for (const list of data.playlists) {
  await text('.library .entry', list.name);
  await ok(`${list.name}: songs`, `[document.querySelector('.hero h1').textContent, document.querySelectorAll('button.tr').length, document.querySelectorAll('button.tr:disabled').length, document.querySelector('.pane.list').scrollTop]`, [list.name, list.tracks.length, list.tracks.filter((id) => sound(id) === 'none').length, 0]);
}

const playing = `document.querySelector('.disc.white').getAttribute('aria-label')==='Pause'`, title = `document.querySelector('.now h2').textContent`, covered = `!!document.querySelector('.screen > .cover')`;
const find = (kind) => { for (const list of data.playlists) { const n = list.tracks.findIndex((id) => sound(id) === kind); if (n >= 0) return [list, n, data.songs[list.tracks[n]].title]; } };
const clip = find('clip'), full = find('full');
if (clip) {
  const [list, n, name] = clip;
  await text('.library .entry', list.name); await press(n);
  await until('preview plays', `${playing} && clip.currentTime > .3`); await ok('preview shows its cover', `[${title}, ${covered}]`, [name, true]);
  await click('.disc.white'); await until('preview pauses', `!(${playing}) && clip.paused`);
  await click('.disc.white'); await until('and goes on', `${playing} && !clip.paused`);
  await ev(`clip.currentTime = clip.duration - .4`); await until('next song follows', `${title} !== ${JSON.stringify(name)}`);
  await click('[aria-label=Close]'); await sleep(400); await ok('closing stops it', `[clip.paused, ${count}]`, [true, 0]);
  await click('#dock [aria-label=Spotify]'); await sleep(500);
}
if (full) {
  const [list, n, name] = full;
  await text('.library .entry', list.name); await press(n);
  await until('full song plays', playing); await ok('full song shows its video', `[${title}, ${covered}]`, [name, false]);
}
if (clip && full) {
  await text('.library .entry', clip[0].name); await press(clip[1]); await until('video to preview', `${playing} && !clip.paused && ${covered}`); await sleep(1500); await ok('still playing', playing);
  await text('.library .entry', full[0].name); await press(full[1]); await until('preview to video', `${playing} && clip.paused && !${covered}`); await sleep(1500); await ok('still playing', `${playing} && clip.paused`);
}
done();
