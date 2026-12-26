/* The Mac's genie effect.
   The window is cut into horizontal bands. In every frame, each band is mapped onto a
   trapezoid between two curves that run from the window's sides to its Dock tile.
   Neighbouring bands share an edge, so together they read as one bending sheet.
   This works on copies of the window's DOM, outside React, so it costs no renders. */

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const smooth = (a, b, p) => { const t = clamp((p - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

// A still copy of the window. Live frames would reload in a copy, so a poster stands in for them.
export function still(win) {
  const copy = win.cloneNode(true);
  const from = win.querySelectorAll('*');
  const { bottom } = win.getBoundingClientRect();
  copy.querySelectorAll('*').forEach((el, i) => {
    // Every band gets a copy, so rows of a long list that are out of sight below are left out.
    if (el.matches('.entry, .tr') && from[i].getBoundingClientRect().top > bottom) return el.remove();
    el.removeAttribute('id');
    if (from[i].scrollTop && el.firstElementChild) el.firstElementChild.style.marginTop = `${-from[i].scrollTop}px`;
    if (el.tagName === 'IFRAME') {
      const poster = document.createElement('div');
      poster.className = 'poster';
      poster.style.cssText = `width:${from[i].offsetWidth}px;height:${from[i].offsetHeight}px;background-image:url("${from[i].closest('[data-poster]')?.dataset.poster || ''}")`;
      el.replaceWith(poster);
    }
  });
  copy.hidden = false;
  copy.inert = true;
  copy.style.cssText = `width:${win.offsetWidth}px;height:${win.offsetHeight}px;left:0;top:0;visibility:visible`;
  return copy;
}

let prepared = null;
function slice(win) {
  if (prepared?.win === win) { const ready = prepared; prepared = null; return ready; }
  discard();
  const rect = win.getBoundingClientRect();
  const count = clamp(Math.round(rect.height / 28), 14, 32);
  const h = rect.height / count;
  const sheet = still(win);
  const stage = document.createElement('div');
  stage.className = 'genie';
  stage.setAttribute('aria-hidden', 'true');
  const bands = Array.from({ length: count }, (_, i) => {
    const band = document.createElement('div');
    band.style.cssText = `width:${rect.width}px;height:${h + 1}px`; // 1px overlap hides the seams
    const copy = i ? sheet.cloneNode(true) : sheet;
    copy.style.transform = `translateY(${-i * h}px)`;
    band.append(copy);
    return band;
  });
  stage.append(...bands);
  document.body.append(stage);
  return { win, stage, bands, rect, h };
}

// Slicing on press, not on click, keeps its cost out of the animation.
export function prepare(win) { prepared = slice(win); }
export function discard() { prepared?.stage.remove(); prepared = null; }

// Resolves with a function that removes the copies, for when the real thing is back in place.
export async function genie(win, tile, { back = false, slow = false } = {}) {
  const { stage, bands, rect, h } = slice(win);
  const dock = tile.getBoundingClientRect();
  const duration = slow ? 3600 : 560;

  // Work out every frame first, then let the browser's compositor play them. Setting
  // transforms from script on each frame makes it rebuild its layers and drops frames.
  const steps = Math.round(duration / (slow ? 33 : 12));
  const frames = bands.map(() => []);
  for (let step = 0; step <= steps; step++) {
    const p = back ? 1 - step / steps : step / steps;
    const squeeze = smooth(0, .42, p);
    const top = mix(rect.top, dock.top, smooth(.28, 1, p));
    const bottom = mix(rect.bottom, dock.bottom, smooth(0, .52, p));
    const edge = (y) => {
      const k = smooth(rect.top, dock.top, y) * squeeze;
      return [mix(rect.left, dock.left, k), mix(rect.right, dock.right, k)];
    };
    let y0 = top;
    let [l0, r0] = edge(y0);
    frames.forEach((band, i) => {
      const y1 = mix(top, bottom, (i + 1) / bands.length);
      const [l1, r1] = edge(y1);
      // Rectangle to trapezoid, as a projective transform.
      const d = (r0 - l0) / (r1 - l1);
      band.push(`matrix3d(${(r0 - l0) / rect.width},0,0,0,${(l1 * d - l0) / h},${(y1 * d - y0) / h},0,${(d - 1) / h},0,0,1,0,${l0},${y0},0,1)`);
      [y0, l0, r0] = [y1, l1, r1];
    });
  }
  stage.classList.add('on');
  const playing = bands.map((band, i) => band.animate({ transform: frames[i] }, { duration, fill: 'both' }));
  await Promise.all(playing.map((a) => a.finished));
  return () => stage.remove();
}
