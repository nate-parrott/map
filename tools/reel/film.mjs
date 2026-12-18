// node film.mjs stills|film [ids]; SIZE=720x720 for square, 1280x720 for wide (pictures come out 1.5 times that)
import { open } from './cdp.mjs'; import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'; import { SHOTS, CARDS, env, FPS } from './shots.mjs';
const mode = process.argv[2], ids = process.argv[3]?.split(','), BASE = process.env.BASE || 'http://localhost:5173', [W, H] = (process.env.SIZE || '720x720').split('x').map(Number);
for (const city of ['nyc', 'sf']) { const list = (ids?.some((i) => CARDS.some((c) => c.id === i)) ? CARDS : SHOTS).filter((s) => s.city === city && (!ids || ids.includes(s.id))); if (!list.length) continue;
  const t = await open('about:blank', { w: W, h: H, dpr: 1, mobile: false }); await t.send('Page.navigate', { url: `${BASE}/${city}?time=day&weather=clear#14/${city === 'nyc' ? '40.74/-73.98' : '37.79/-122.42'}/0/0` }); await t.sleep(2500); await t.ready(); await t.sleep(2500);
  await t.evaluate(readFileSync('rig.js', 'utf8') + ';1'); console.log(city, await t.evaluate(`rig(${W},${H},2)`));
  for (const s of list) { const n = s.secs * FPS, dir = `f/${s.id}`; mkdirSync(dir, { recursive: true }); const t0 = Date.now();
    const at = mode === 'stills' ? [0, Math.round(n / 2), n - 1] : Array.from({ length: n }, (_, i) => i);
    for (const [k, i] of at.entries()) { const u = i / (n - 1), p = `phone/${String(i).padStart(4, '0')}.jpg`, phone = s.phone && existsSync(p) ? readFileSync(p).toString('base64') : null;
      const b = await t.evaluate(`draw(${JSON.stringify(s)},${JSON.stringify(env(s, u))},${u},${i},${k === 0 || mode === 'stills'},${JSON.stringify(phone)})`);
      writeFileSync(mode === 'stills' ? `still-${s.id}-${k}.jpg` : `${dir}/${String(i).padStart(4, '0')}.jpg`, Buffer.from(b, 'base64')); }
    console.log(s.id, at.length, 'frames', ((Date.now() - t0) / 1000).toFixed(1) + 's'); }
  if (t.logs.some((l) => !/vite|reel/.test(l))) console.log(t.logs.filter((l) => !/vite|reel/.test(l)).slice(0, 5)); t.close(); }
