import { useMemo } from 'react';
import { useLive } from './desktop.js';
import { appIcon } from './icons.jsx';
import spotify from './spotify.json';

/* Spotify only gives full songs to visitors who log in with Premium, so the sound
   comes from YouTube's official player, which needs no login. A song without a
   YouTube id plays Spotify's own 30-second preview instead. */

const songs = Object.fromEntries(Object.entries(spotify.songs).map(([id, s]) => [id, { id, ...s, artist: s.artists.join(', ') }]));
export const tracks = Object.values(songs);
export const playable = (track) => !!(track.youtube || track.preview);
// The 30 artists or albums with the most songs in the playlists.
const groupBy = (key, kind) => [...new Set(tracks.flatMap(key))].map((name) => {
  const own = tracks.filter((t) => key(t).includes(name));
  return { name, kind, sub: kind, cover: own[0].cover, tracks: own };
}).sort((a, b) => b.tracks.length - a.tracks.length).slice(0, 30);
export const library = {
  Playlists: spotify.playlists.map((p) => ({ ...p, kind: 'Public Playlist', sub: `Playlist · ${p.by}`, tracks: p.tracks.map((id) => songs[id]) })),
  Artists: groupBy((t) => t.artists, 'Artist'),
  Albums: groupBy((t) => [t.album], 'Album'),
};
const [first] = library.Playlists;

let youtube;
const loadYouTube = () => youtube ??= new Promise((done, fail) => {
  window.onYouTubeIframeAPIReady = done;
  const script = document.createElement('script');
  script.src = 'https://www.youtube.com/iframe_api';
  script.onerror = () => { youtube = null; fail(); };
  document.head.append(script);
});

export function useMusic(notify) {
  const [state, set, live] = useLive({ now: null, from: first.name, queue: first.tracks.filter(playable), playing: false, shuffle: false, repeat: 0, volume: 60 });

  const controls = useMemo(() => {
    let player = null;
    let ready = false;
    let waiting = null; // a song picked before the player was ready
    let fails = 0;
    let started = false; // whether the current song has been heard

    // The preview player answers to the YouTube player's names, so the controls work with either.
    const clip = Object.assign(new Audio(), {
      volume: live.current.volume / 100,
      playVideo() { this.play().catch(() => {}); }, pauseVideo() { this.pause(); },
      getCurrentTime() { return this.currentTime; }, getDuration() { return this.duration || 0; },
      seekTo(seconds) { this.currentTime = seconds; }, setVolume(volume) { this.volume = volume / 100; },
    });
    const onClip = () => !!live.current.now && !live.current.now.youtube;
    const current = () => onClip() ? clip : live.current.now && ready ? player : null; // null while YouTube loads

    // Without a track, starts at the list's first song that has sound.
    const play = (track, list) => {
      track ??= list.tracks.find(playable);
      if (!track) return;
      set({ now: track, ...(list && { queue: list.tracks.filter(playable), from: list.name }) });
      waiting = null;
      started = false;
      if (track.youtube) {
        clip.pause();
        if (ready) player.loadVideoById(track.youtube); else waiting = track;
      } else {
        if (ready) player.stopVideo();
        clip.src = track.preview;
        clip.playVideo();
      }
    };
    const skip = (step, auto) => {
      const { queue, now, shuffle, repeat } = live.current;
      if (!now) return;
      if (step < 0 && current()?.getCurrentTime() > 3) return current().seekTo(0, true);
      const at = queue.indexOf(now);
      if (shuffle && queue.length > 1) {
        const others = queue.filter((t) => t !== now);
        return play(others[Math.floor(Math.random() * others.length)]);
      }
      if (auto && at === queue.length - 1 && !repeat) return set({ playing: false });
      play(queue[(at + step + queue.length) % queue.length]);
    };
    const ended = () => live.current.repeat === 2 ? play(live.current.now) : skip(1, true);
    const failed = () => {
      const { now, queue } = live.current;
      if (!now) return;
      // YouTube gives some visitors only the first minute. Going back to the start as a preview would be worse than moving on.
      if (now.youtube && started) {
        notify(appIcon('spotify'), 'Spotify', `YouTube cut “${now.title}” short.`);
        return skip(1, true);
      }
      if (now.youtube && now.preview) { now.youtube = ''; return play(now); } // the video is blocked here, so use the preview
      notify(appIcon('spotify'), 'Spotify', `“${now.title}” can’t be played here. Skipping.`);
      if (++fails < queue.length) skip(1, true); else set({ playing: false });
    };
    // Each player reports late, so one that has been switched away from is ignored.
    clip.onplaying = () => { if (onClip()) { fails = 0; set({ playing: true }); } };
    clip.onpause = () => { if (onClip() && !clip.ended) set({ playing: false }); };
    clip.onended = () => { if (onClip()) ended(); };
    clip.onerror = () => { if (onClip()) failed(); };

    // Puts the player in the box and returns its cleanup, for use in an effect.
    const attach = (box) => {
      let gone = false;
      loadYouTube().then(() => {
        if (gone) return;
        const { PlayerState } = window.YT;
        player = new window.YT.Player(box.appendChild(document.createElement('div')), {
          host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%', videoId: live.current.queue.find((t) => t.youtube)?.youtube,
          playerVars: { controls: 0, playsinline: 1, rel: 0, disablekb: 1, origin: location.origin },
          events: {
            onReady: () => {
              if (gone) return;
              ready = true;
              player.setVolume(live.current.volume);
              if (waiting) player.loadVideoById(waiting.youtube);
              waiting = null;
            },
            onStateChange: ({ data }) => {
              if (gone || onClip()) return;
              if (data === PlayerState.ENDED) return ended();
              if (data === PlayerState.PLAYING) { fails = 0; started = true; set({ playing: true, now: live.current.now || live.current.queue[0] }); }
              if (data === PlayerState.PAUSED) set({ playing: false });
            },
            onAutoplayBlocked: () => notify(appIcon('spotify'), 'Spotify', 'Your browser is holding the sound. Press the video once to start it.'),
            onError: () => { if (!gone && !onClip()) failed(); },
          },
        });
      }).catch(() => notify(appIcon('spotify'), 'Spotify', 'The music player could not load. Check your connection.'));
      return () => {
        gone = true;
        clip.pause();
        if (!player && !onClip()) return; // closed before it loaded: a song already picked still plays next time
        ready = false;
        waiting = null;
        player?.destroy();
        player = null;
        box.replaceChildren();
        set({ now: null, playing: false });
      };
    };

    return {
      attach, play, skip,
      pause: () => current()?.pauseVideo(),
      stop: () => set({ now: null, playing: false }),
      // Plays or pauses. With nothing picked yet, starts the given list.
      toggle: (list = first) => {
        if (!live.current.now) return play(null, list);
        if (live.current.playing) current()?.pauseVideo(); else current()?.playVideo();
      },
      setVolume: (volume) => { set({ volume }); clip.setVolume(volume); if (ready) player.setVolume(volume); },
      seek: (part) => { const on = current(); on?.seekTo(on.getDuration() * part, true); },
      time: () => { const on = current(); return on ? [on.getCurrentTime() || 0, on.getDuration() || 0] : [0, 0]; },
      toggleShuffle: () => set({ shuffle: !live.current.shuffle }),
      cycleRepeat: () => set({ repeat: (live.current.repeat + 1) % 3 }),
    };
  }, []);

  return { ...state, ...controls };
}
