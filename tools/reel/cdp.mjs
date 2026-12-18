// node cdp.mjs <url> <script file or -e code> [w h dpr] [shot.png]; own headless Chrome
import { spawn } from 'node:child_process'; import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os';
export async function open(url, { w = 402, h = 874, dpr = 3, mobile = true } = {}) {
  const port = 9300 + Math.floor(Math.random() * 500), dir = mkdtempSync((process.env.TMPDIR || tmpdir()) + '/cr-');
  const p = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--use-angle=metal', '--enable-gpu', '--no-first-run', '--enable-webgl-developer-extensions', '--disable-background-timer-throttling', 'about:blank'], { stdio: 'ignore' });
  let list; for (let i = 0; i < 60; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (list.length) break; } catch {} await new Promise((f) => setTimeout(f, 200)); }
  const ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl); await new Promise((f) => (ws.onopen = f));
  let id = 0; const wait = new Map(), logs = []; ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { wait.get(m.id)?.(m); wait.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') logs.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); else if (m.method === 'Runtime.consoleAPICalled') logs.push(m.params.args.map((a) => a.value ?? a.description).join(' ')); };
  const send = (method, params = {}) => new Promise((f) => { const n = ++id; wait.set(n, f); ws.send(JSON.stringify({ id: n, method, params })); });
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile }); if (mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await send('Page.navigate', { url });
  const evaluate = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text); return r.result.result.value; };
  const ready = async () => { for (let i = 0; i < 150; i++) { if (await evaluate('!!(window.map&&window.map.renderer)')) return; await new Promise((f) => setTimeout(f, 200)); } throw new Error('not ready ' + logs.join('\n')); };
  const shot = async (file) => writeFileSync(file, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'));
  return { send, evaluate, ready, shot, logs, sleep: (t) => new Promise((f) => setTimeout(f, t)), close: () => { ws.close(); p.kill(); } };
}
