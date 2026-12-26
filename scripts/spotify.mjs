// Copies a public Spotify profile into the site: name, picture, the public playlists its owner made and the first 30 songs of each.
// Run it again after changing your playlists: npm run spotify -- https://open.spotify.com/user/...
// Spotify only puts the first 10 playlists and 30 songs in its pages. "youtube" ids already in spotify.json are kept.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const root = new URL('..', import.meta.url);
const json = new URL('src/spotify.json', root);

// Each page carries its own data as base64 JSON.
export function parse(html, path) {
  const data = html.match(/<script id="initialState"[^>]*>([^<]+)</)?.[1];
  const state = data && JSON.parse(Buffer.from(data, 'base64').toString());
  const item = Object.values(state?.entities?.items ?? {})[0];
  if (!item) throw new Error(`Spotify sent no data for ${path}. Is it public?`);
  return { ...item, color: Object.values(state.colorExtraction?.colors ?? {})[0] };
}

const id = (uri) => uri.split(':').pop();
const picture = (sources = []) => (sources.find((s) => (s.height ?? s.maxHeight) === 300) ?? sources[0])?.url ?? '';

// null for what the site cannot show as a song: podcasts, local files and songs that are gone or not sold here.
export function song({ itemV3 }) {
  const d = itemV3?.data;
  if (!d?.uri?.startsWith('spotify:track:') || !d.identityTrait?.name) return null;
  const { name, contributors, contentHierarchyParent: album } = d.identityTrait;
  const { seconds } = d.consumptionExperienceTrait.duration;
  return {
    title: name,
    artists: contributors.items.map((a) => a.name),
    album: album?.identityTrait.name ?? '',
    length: `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`,
    cover: picture(d.visualIdentityTrait?.squareCoverImage?.image.data.sources).replace(/^https:\/\/image-cdn-\w+\.spotifycdn\.com/, 'https://i.scdn.co'),
    preview: d.previewPlaybackTrait?.previewMedia?.media?.asset?.cdnUrl ?? '',
  };
}

// Playlists made by hand for the site have no Spotify link. They stay, until one with the same name comes from Spotify.
export const handmade = (old, playlists) => old.playlists.filter((p) => !p.url && !playlists.some((q) => q.name === p.name));

async function main(link = '') {
  const user = link.match(/open\.spotify\.com\/(?:intl-\w+\/)?user\/([^/?#]+)/)?.[1];
  if (!user) throw new Error('Give your profile link: npm run spotify -- https://open.spotify.com/user/...');
  const get = async (url) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${res.status} from ${url}`);
    return res;
  };
  const read = async (path) => parse(await (await get(`https://open.spotify.com/${path}`)).text(), path);
  // Spotify's links to profile and playlist pictures can expire, so those are saved next to the site's own pictures.
  mkdirSync(new URL('public/assets/spotify/', root), { recursive: true });
  const save = async (url, name) => {
    if (!url) return '';
    writeFileSync(new URL(`public/assets/spotify/${name}.jpg`, root), Buffer.from(await (await get(url)).arrayBuffer()));
    return `assets/spotify/${name}.jpg`;
  };

  const me = await read(`user/${user}`);
  // A deleted playlist can stay listed on the profile as "NotFound".
  const listed = me.publicPlaylistsV2?.items ?? [];
  const list = listed.filter((i) => i.data?.__typename === 'Playlist');
  let total = me.publicPlaylistsV2?.totalCount - (listed.length - list.length);
  const old = JSON.parse(readFileSync(json));
  const songs = {};
  const playlists = [];
  for (const { _uri } of list) {
    const p = await read(`playlist/${id(_uri)}`);
    if (p.ownerV2.data.uri !== me.uri) { console.log(`${p.name}: made by ${p.ownerV2.data.name}, left out`); total--; continue; }
    const tracks = [];
    for (const item of p.content.items) {
      const s = song(item);
      if (!s) continue;
      const key = id(item.itemV3.data.uri);
      songs[key] = { ...s, youtube: old.songs[key]?.youtube ?? '' };
      if (!tracks.includes(key)) tracks.push(key);
    }
    if (!tracks.length) { console.log(`${p.name}: empty, left out`); total--; continue; }
    playlists.push({
      name: p.name, by: p.ownerV2.data.name, url: `https://open.spotify.com/playlist/${id(_uri)}`, total: p.content.totalCount,
      cover: await save(picture(p.images.items[0]?.sources), id(_uri)) || songs[tracks[0]].cover,
      color: p.color && `rgb(${p.color.join(' ')})`, tracks,
    });
    console.log(`${p.name}: ${tracks.length} of ${p.content.totalCount} songs`);
  }
  if (!playlists.length) throw new Error(`${me.name} has no public playlists of their own. In Spotify: open one, Make public, then Add to profile.`);
  const own = handmade(old, playlists);
  for (const key of own.flatMap((p) => p.tracks)) songs[key] ??= old.songs[key];
  total += own.length;
  writeFileSync(json, JSON.stringify({ name: me.name, url: `https://open.spotify.com/user/${user}`, image: await save(picture(me.avatar?.sources), 'me'), color: me.avatar?.extractedColors?.colorDark?.hex, total, playlists: [...own, ...playlists], songs }, null, 1) + '\n');
  const all = Object.values(songs);
  const silent = all.filter((s) => !s.youtube && !s.preview);
  console.log(`Saved ${me.name}: ${own.length + playlists.length} of ${total} playlists, ${all.length} songs. Full length: ${all.filter((s) => s.youtube).length}. No sound: ${silent.length}`);
  for (const s of silent) console.log(`  ${s.title} - ${s.artists.join(', ')}`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv[2]).catch((e) => { console.error(e.message); process.exitCode = 1; });
