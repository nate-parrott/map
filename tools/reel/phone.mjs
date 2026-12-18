// The page on a phone, zoomed with a thumb on the right edge.
import { open } from './cdp.mjs'; import { writeFileSync, mkdirSync } from 'node:fs'; mkdirSync('phone', { recursive: true });
const t = await open('about:blank', { w: 402, h: 874, dpr: 2 }); await t.send('Page.navigate', { url: 'http://localhost:5173/nyc?time=day&weather=clear#13/40.7484/-73.9857/0/0' }); await t.sleep(2500); await t.ready(); await t.sleep(5000);
await t.evaluate(`document.body.insertAdjacentHTML('beforeend','<div id="thumb" style="position:fixed;z-index:9;width:46px;height:46px;margin:-23px;border-radius:50%;background:rgba(255,250,240,.55);border:2.5px solid #fff;box-shadow:0 3px 14px rgba(40,20,10,.45);pointer-events:none"></div>');1`);
for (const z of [14, 15, 16, 16.6, 15, 14, 13]) { await t.evaluate(`map.cam.zoom=${z};map.invalidate();1`); await t.sleep(700); }
const N = 120, T = (type, y) => t.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 392, y, id: 0 }] }), smooth = (u) => u * u * (3 - 2 * u);
for (let i = 0; i < N; i++) { const u = smooth(Math.min(1, Math.max(0, (i - 10) / 98))), y = 780 - 368 * u; if (i === 0) await T('touchStart', y); else if (i > 9) await T('touchMove', y);
  await t.evaluate(`Object.assign(document.querySelector('#thumb').style,{left:'382px',top:'${y}px'});1`); await t.sleep(45);
  writeFileSync(`phone/${String(i).padStart(4, '0')}.jpg`, Buffer.from((await t.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 })).result.data, 'base64')); }
console.log('zoom', await t.evaluate('map.cam.zoom')); t.close();
