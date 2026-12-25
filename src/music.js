import { useMemo } from 'react';
import { SITE } from './content.js';
import { useLive } from './desktop.js';
import { appIcon } from './icons.jsx';

/* Spotify only gives full songs to visitors who log in with Premium, so the sound
   comes from YouTube's official player, which needs no login. */

export const tracks = SITE.playlists.flatMap((p) => p.tracks);
const groupBy = (key, kind) => [...new Set(tracks.flatMap(key))].map((name) => ({ name, kind, sub: kind, tracks: tracks.filter((t) => key(t).includes(name)) }));
export const library = {
  Playlists: SITE.playlists.map((p) => ({ ...p, kind: 'Public Playlist', sub: `Playlist · ${SITE.name}` })),
  Artists: groupBy((t) => t.artist.split(', '), 'Artist'),
  Albums: groupBy((t) => [t.album], 'Album'),
};
export const art = (track) => `https://i.ytimg.com/vi/${track.youtube}/mqdefault.jpg`;

let youtube;
const loadYouTube = () => youtube ??= new Promise((done, fail) => {
  window.onYouTubeIframeAPIReady = done;
  const script = document.createElement('script');
  script.src = 'https://www.youtube.com/iframe_api';
  script.onerror = () => { youtube = null; fail(); };
  document.head.append(script);
});

export function useMusic(notify) {
  const [state, set, live] = useLive({ now: null, from: library.Playlists[0].name, queue: library.Playlists[0].tracks, playing: false, shuffle: false, repeat: 0, volume: 60 });

  const controls = useMemo(() => {
    let player = null;
    let ready = false;
    let waiting = null; // a song picked before the player was ready
    let fails = 0;

    const play = (track, list) => {
      set({ now: track, ...(list && { queue: list.tracks, from: list.name }) });
      if (ready) player.loadVideoById(track.youtube); else waiting = track;
    };
    const skip = (step, auto) => {
      const { queue, now, shuffle, repeat } = live.current;
      if (!now) return;
      if (step < 0 && ready && player.getCurrentTime() > 3) return player.seekTo(0, true);
      const at = queue.indexOf(now);
      if (shuffle && queue.length > 1) {
        const others = queue.filter((t) => t !== now);
        return play(others[Math.floor(Math.random() * others.length)]);
      }
      if (auto && at === queue.length - 1 && !repeat) return set({ playing: false });
      play(queue[(at + step + queue.length) % queue.length]);
    };

    // Puts the player in the box and returns its cleanup, for use in an effect.
    const attach = (box) => {
      let gone = false;
      loadYouTube().then(() => {
        if (gone) return;
        const { PlayerState } = window.YT;
        player = new window.YT.Player(box.appendChild(document.createElement('div')), {
          host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%', videoId: live.current.queue[0].youtube,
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
              if (gone) return;
              if (data === PlayerState.ENDED) return live.current.repeat === 2 ? play(live.current.now) : skip(1, true);
              if (data === PlayerState.PLAYING) { fails = 0; set({ playing: true, now: live.current.now || live.current.queue[0] }); }
              if (data === PlayerState.PAUSED) set({ playing: false });
            },
            onAutoplayBlocked: () => notify(appIcon('spotify'), 'Spotify', 'Your browser is holding the sound. Click the video once to start it.'),
            onError: () => {
              const { now, queue } = live.current;
              if (gone || !now) return;
              notify(appIcon('spotify'), 'Spotify', `“${now.title}” can’t be played here. Skipping.`);
              if (++fails < queue.length) skip(1, true); else set({ playing: false });
            },
          },
        });
      }).catch(() => notify(appIcon('spotify'), 'Spotify', 'The music player could not load. Check your connection.'));
      return () => {
        gone = true;
        if (!player) return; // closed before it loaded: a song already picked still plays next time
        ready = false;
        waiting = null;
        player.destroy();
        player = null;
        box.replaceChildren();
        set({ now: null, playing: false });
      };
    };

    return {
      attach, play, skip,
      pause: () => ready && player.pauseVideo(),
      // Plays or pauses. With nothing picked yet, starts the given list.
      toggle: (list = library.Playlists[0]) => {
        if (!live.current.now) return play(list.tracks[0], list);
        if (ready) live.current.playing ? player.pauseVideo() : player.playVideo();
      },
      setVolume: (volume) => { set({ volume }); if (ready) player.setVolume(volume); },
      seek: (part) => ready && player.seekTo(player.getDuration() * part, true),
      time: () => ready && live.current.now ? [player.getCurrentTime() || 0, player.getDuration() || 0] : [0, 0],
      toggleShuffle: () => set({ shuffle: !live.current.shuffle }),
      cycleRepeat: () => set({ repeat: (live.current.repeat + 1) % 3 }),
    };
  }, []);

  return { ...state, ...controls };
}
