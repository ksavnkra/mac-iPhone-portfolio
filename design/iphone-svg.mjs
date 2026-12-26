// Turns iphone.html into iphone-for-figma.svg: real shapes, pictures and text, which Figma opens as editable layers.
import { writeFileSync } from 'node:fs'; import { open } from '../test/chrome.mjs';
const p = await open({ w: 3868, h: 2430, locked: true, port: 9462, url: new URL('iphone.html', import.meta.url).href });
const svg = await p.ev(`(async () => {
  await document.fonts.ready;
  const defs = [], pics = new Map(); let id = 0;
  const n = (v) => +v.toFixed(2), esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const paint = (c) => { const [r, g, b, a = 1] = c.match(/[\\d.]+/g).map(Number); return ['rgb(' + [r, g, b] + ')', a]; };
  const clear = (c) => c === 'transparent' || /^rgba.*, 0\\)$/.test(c);
  const rect = (b, r, attrs) => '<rect x="' + n(b.x) + '" y="' + n(b.y) + '" width="' + n(b.width) + '" height="' + n(b.height) + '" rx="' + n(Math.min(r, b.width / 2, b.height / 2)) + '" ' + attrs + '/>';
  // A picture as Figma itself writes one: a pattern that covers its box.
  const picture = async (src, b) => {
    if (!pics.has(src)) { const i = new Image(); i.src = src; await i.decode(); pics.set(src, { name: 'img' + pics.size, w: i.naturalWidth, h: i.naturalHeight }); defs.push('<image id="' + pics.get(src).name + '" width="' + i.naturalWidth + '" height="' + i.naturalHeight + '" preserveAspectRatio="none" xlink:href="' + src + '"/>'); }
    const { name, w, h } = pics.get(src), k = Math.max(b.width / w, b.height / h), sx = k / b.width, sy = k / b.height;
    defs.push('<pattern id="p' + ++id + '" patternContentUnits="objectBoundingBox" width="1" height="1"><use xlink:href="#' + name + '" transform="matrix(' + [sx, 0, 0, sy, (1 - w * sx) / 2, (1 - h * sy) / 2].map((v) => v.toFixed(6)).join(' ') + ')"/></pattern>');
    return 'fill="url(#p' + id + ')"';
  };
  const ascent = (cs) => { const c = document.createElement('canvas').getContext('2d'); c.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; return c.measureText('x').fontBoundingBoxAscent; };
  const text = (node) => {
    const cs = getComputedStyle(node.parentElement), lines = []; let i = 0;
    for (const ch of node.data) { const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i += ch.length); const b = r.getClientRects()[0]; if (!b) continue; const last = lines.at(-1); if (last && Math.abs(last.b.y - b.y) < 6) last.t += ch; else if (ch.trim()) lines.push({ t: ch, b }); }
    const [fill, a] = paint(cs.color), up = ascent(cs);
    return lines.map(({ t, b }) => '<text x="' + n(b.x) + '" y="' + n(b.y + up) + '" font-family="SF Pro" font-size="' + parseFloat(cs.fontSize) + '" font-weight="' + cs.fontWeight + '"' + (parseFloat(cs.letterSpacing) ? ' letter-spacing="' + cs.letterSpacing + '"' : '') + ' fill="' + fill + '" fill-opacity="' + a + '">' + esc(t.trimEnd()) + '</text>').join('');
  };
  const glyph = (e, b) => {
    const v = e.viewBox.baseVal, copy = e.cloneNode(true), from = e.querySelectorAll('*');
    copy.querySelectorAll('*').forEach((c, i) => { const cs = getComputedStyle(from[i]); c.removeAttribute('class'); for (const k of ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin']) c.setAttribute(k, cs.getPropertyValue(k).replace('px', '')); });
    return '<g transform="translate(' + n(b.x) + ' ' + n(b.y) + ') scale(' + n(b.width / v.width) + ')">' + copy.innerHTML + '</g>';
  };
  const walk = async (e) => {
    const b = e.getBoundingClientRect(), cs = getComputedStyle(e), r = parseFloat(cs.borderTopLeftRadius) || 0; let out = '';
    if (e.localName === 'svg') return glyph(e, b);
    if (e.localName === 'img') return rect(b, r, await picture(e.src, b));
    if (e.className === 'edge') {
      defs.push('<linearGradient id="glow" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ff8a3d"/><stop offset=".25" stop-color="#ff4f79"/><stop offset=".6" stop-color="#c65cff"/><stop offset="1" stop-color="#2fd0ff"/></linearGradient><filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter><clipPath id="screen">' + rect(b, r, '') + '</clipPath>');
      return '<g clip-path="url(#screen)">' + rect(b, r, 'fill="none" stroke="url(#glow)" stroke-width="22" stroke-opacity=".7" filter="url(#soft)"') + '</g>' + rect({ x: b.x + 1.5, y: b.y + 1.5, width: b.width - 3, height: b.height - 3 }, r, 'fill="none" stroke="url(#glow)" stroke-width="3"');
    }
    const url = cs.backgroundImage.match(/url\\("(.+)"\\)/), stops = cs.backgroundImage.startsWith('linear') && cs.backgroundImage.match(/rgba?\\([^)]+\\)/g);
    if (!clear(cs.backgroundColor)) { const [f, a] = paint(cs.backgroundColor); out += rect(b, r, 'fill="' + f + '" fill-opacity="' + a + '"'); }
    if (url) out += rect(b, r, await picture(url[1], b));
    if (stops) { defs.push('<linearGradient id="g' + ++id + '" x1="0" y1="0" x2="0" y2="1"><stop stop-color="' + stops[0] + '"/><stop offset="1" stop-color="' + stops[1] + '"/></linearGradient>'); out += rect(b, r, 'fill="url(#g' + id + ')"'); }
    const line = cs.boxShadow.match(/^(rgba?\\([^)]+\\)) 0px 0px 0px 1px inset$/);
    if (line) { const [s, a] = paint(line[1]); out += rect({ x: b.x + .5, y: b.y + .5, width: b.width - 1, height: b.height - 1 }, r, 'fill="none" stroke="' + s + '" stroke-opacity="' + a + '"'); }
    const phone = e.classList.contains('phone');
    if (!phone) for (const [side, box] of [['Top', [b.x, b.y, b.width, 0]], ['Bottom', [b.x, b.bottom, b.width, 0]], ['Left', [b.x, b.y, 0, b.height]]]) {
      const w = parseFloat(cs['border' + side + 'Width']); if (!w) continue; const [f] = paint(cs['border' + side + 'Color']);
      out += rect({ x: box[0], y: box[1] - (side === 'Bottom' ? w : 0), width: box[2] || w, height: box[3] || w }, 0, 'fill="' + f + '"');
    }
    let inside = '';
    for (const c of e.childNodes) inside += c.nodeType === 3 ? (c.data.trim() ? text(c) : '') : c.nodeType === 1 && c.localName !== 'style' ? await walk(c) : '';
    if (cs.overflow === 'hidden' && inside) { defs.push('<clipPath id="c' + ++id + '">' + rect(b, r, '') + '</clipPath>'); inside = '<g clip-path="url(#c' + id + ')">' + inside + '</g>'; }
    if (phone) inside += rect({ x: b.x + 2.5, y: b.y + 2.5, width: b.width - 5, height: b.height - 5 }, r - 2.5, 'fill="none" stroke="#3a3a3d" stroke-width="5"');
    const name = e.classList.contains('col') ? e.querySelector('.cap b').textContent : e.className || '';
    return out + (name && inside ? '<g id="' + esc(name) + '">' + inside + '</g>' : inside);
  };
  const board = document.querySelector('.board'), b = board.getBoundingClientRect(), body = await walk(board);
  return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' + b.width + '" height="' + b.height + '" viewBox="0 0 ' + b.width + ' ' + b.height + '"><defs>' + defs.join('') + '</defs>' + body + '</svg>';
})()`);
writeFileSync(new URL('iphone-for-figma.svg', import.meta.url), svg); console.log((svg.length / 1e6).toFixed(1), 'MB', svg.match(/<text/g).length, 'texts'); p.close(); process.exit(0);
