// Drives Chrome over its debugging protocol, so the tests need no extra packages.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';
export async function open({ w = 1920, h = 1080, mobile = false, locked = false, iphone = false, screen = 0, url = process.env.URL || 'http://localhost:5173/', port = 9333 } = {}) {
  const dir = mkdtempSync(tmpdir() + '/portfolio-');
  const chrome = spawn('google-chrome', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, `--window-size=${w},${h}`, '--autoplay-policy=document-user-activation-required', '--no-first-run', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
  // Each profile is up to 200 MB, so remove it even when a test fails.
  process.on('exit', () => { chrome.kill(); rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }); });
  let t; for (let i = 0; i < 60 && !t; i++) { await new Promise(r => setTimeout(r, 150)); try { t = (await (await fetch(`http://localhost:${port}/json`)).json()).find(x => x.type === 'page'); } catch {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let n = 0; const wait = new Map(); const errors = [];
  ws.onmessage = ({ data }) => { const m = JSON.parse(data); if (m.id) { wait.get(m.id)(m); wait.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(m.params.entry.text + ' ' + (m.params.entry.url || '')); };
  const send = (method, params = {}) => new Promise(r => { wait.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile, screenWidth: Math.max(w, screen), screenHeight: Math.max(h, screen) });
  if (mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  if (iphone) await send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1' });
  await send('Page.navigate', { url }); 
  const sleep = ms => new Promise(r => setTimeout(r, ms)); await sleep(1500);
  const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description + '\n' + expression); return r.result.result.value; };
  const at = (sel) => ev(`(()=>{const e=typeof ${JSON.stringify(sel)}==='string'&&document.querySelector(${JSON.stringify(sel)});if(!e)throw Error('missing ${sel.replace(/['"\\]/g, '')}');e.scrollIntoView({block:'nearest',inline:'nearest'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
  const mouse = (type, x, y, extra = {}) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1, ...extra });
  const click = async (sel, { count = 1, modifiers = 0 } = {}) => { const [x, y] = Array.isArray(sel) ? sel : await at(sel); await mouse('mouseMoved', x, y, { button: 'none' }); for (let c = 1; c <= count; c++) { await mouse('mousePressed', x, y, { clickCount: c, modifiers }); await mouse('mouseReleased', x, y, { clickCount: c, modifiers }); } await sleep(60); };
  const key = async (k, code = k, vk = 0, text) => { await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, text }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk }); await sleep(40); };
  const type = (text) => send('Input.insertText', { text });
  if (!locked) { await click('#lock'); await sleep(700); }
  return { send, ev, click, key, type, mouse, at, sleep, errors, close: () => { ws.close(); chrome.kill(); } };
}
export const kit = (p) => { let n=0, bad=0;
  const ok = async (name, expr, want=true) => { const got = await p.ev(expr); n++; try { assert.deepEqual(got,want); } catch { bad++; console.log('FAIL',name,JSON.stringify(got),'wanted',JSON.stringify(want)); } };
  const text = async (scope, label) => p.click(await p.ev(`(()=>{const e=[...document.querySelectorAll(${JSON.stringify(scope)})].find(x=>x.textContent.includes(${JSON.stringify(label)}));if(!e)throw Error('no '+${JSON.stringify(label)});e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`));
  const menu = async (m, item) => { await p.click(`[data-menu="${m}"]`); await text('.menu button', item); await p.sleep(320); };
  const siri = async (q) => { await p.click('#status [aria-label=Search]'); await p.sleep(80); await p.type(q); await p.key('Enter','Enter',13,'\r'); };
  return { ok, text, menu, siri, done: () => { console.log(n-bad,'of',n,'passed; page errors:',p.errors); p.close(); if (bad || p.errors.length) process.exitCode = 1; } }; };
export const active = `document.querySelector('.win.active')?.dataset.id ?? null`, place = `document.querySelector('.wraps h2').textContent`, count = `document.querySelectorAll('#windows .win').length`;
