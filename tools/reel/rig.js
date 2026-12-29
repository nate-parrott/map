// Runs in the page: stops its own loop and draws the reel one frame at a time.
window.rig = async (W, H, dpr) => {
  const m = map, r = m.renderer, c = m.cam, gl = r.device.gl;
  document.head.insertAdjacentHTML('beforeend', '<style>#bar,#attribution,#sheet,#tip,#toast,#perf{display:none!important}</style>');
  const sleep = (t) => new Promise((f) => setTimeout(f, t));
  for (let i = 0; i < 40 && location.pathname.includes('nyc') && !m.live.data.trips.length; i++) await sleep(250);
  await sleep(1500);
  window.requestAnimationFrame = () => 0; await sleep(100);
  const real = window.fetch; window.fetch = (u, o) => (/mta|feed|relay|map-feeds|open-meteo/.test(String(u)) ? Promise.reject(new Error('reel')) : real(u, o));
  let clock = Date.now() / 1000; m.live.data.now = () => clock; r.life.live.now = () => clock;
  r.layoutLabels = function (cam, vp, theme) { this.labels.setTheme(theme); this.labels.layoutGround([]); this.labels.layout([], cam.width, cam.height, [], true); };
  r.miniature = 'always'; r.setQuality({ ...m.perf.s, shadow: 4096, mesh: 2.5, shadeEvery: 1 });
  c.width = W; c.height = H; r.device.resize(W * dpr, H * dpr);
  const smooth = (t) => t * t * (3 - 2 * t), Y = (lat) => (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2;
  const place = (cam, u) => { const e = .55 * smooth(u) + .45 * u, [a, b] = cam, k = (i) => a[i] + (b[i] - a[i]) * e;
    c.zoom = k(1); c.x = (k(3) + 180) / 360; c.y = Y(k(2)); c.bearing = k(4); c.tilt = k(5); };
  let lead = null, heard = clock;
  const crowd = r.life.crowd, step = crowd.step.bind(crowd);
  crowd.step = (list, w, l, dt, _, pairs) => step(list, w, l, dt, lead, pairs); // the train being followed never makes way
  /** Planes only know the next half minute: start each shot from where they were last heard. */
  const planes = () => { for (const v of m.live.data.vehicles.values()) if (v.kind === 'plane') { v.t0 += clock - heard; v.t1 += clock - heard; } heard = clock; m.live.data.planes = Infinity; };
  const trains = () => r.life.drawn.filter((v) => v.kind === 'train').map((v) => ({ id: v.id, x: c.x + v.x / c.worldSize, y: c.y - v.y / c.worldSize }));
  /** Runs the clock on until a train is at the given place. */
  const wait = async (s) => { const [lat, lon, reach] = s.wait, X = (lon + 180) / 360, Yt = Y(lat);
    for (let k = 0; k < 400; k++) { place(s.cam, 0); clock += 6; r.render(c, dpr, 33); const near = trains().map((t) => ({ ...t, d: Math.hypot(t.x - X, t.y - Yt) * 360 })).sort((a, b) => a.d - b.d)[0]; if (near && near.d < reach) { lead = near.id; return; } if (k % 20 === 0) await sleep(1); } lead = null; console.log('no train for ' + s.id); };
  const follow = () => { const t = trains().find((q) => q.id === lead); if (t) { c.x = t.x; c.y = t.y; } };
  const settle = async () => { for (let i = 0; i < 400; i++) { if (!r.tiles.loading && ![...r.tiles.all.values()].some((t) => t.state === 'loading')) return; await sleep(10); } };
  const out = document.createElement('canvas'); out.width = W * 1.5; out.height = H * 1.5; const OW = out.width, OH = out.height, wide = OW > OH; const x = out.getContext('2d');
  await document.fonts.load('700 80px "Quicksand Variable"');
  const caption = (text, a, y = 985, size = 76) => { x.save(); x.globalAlpha = a; x.font = `700 ${size}px "Quicksand Variable"`; x.textAlign = 'center'; x.fillStyle = '#fffaf0'; x.shadowColor = 'rgba(40,20,10,.55)'; x.shadowBlur = 26; x.shadowOffsetY = 3; x.fillText(text, OW / 2, y); x.shadowBlur = 5; x.fillText(text, OW / 2, y); x.restore(); };
  /** `t`: seconds into the shot; `phone`: a picture of the page on a phone */
  window.draw = async (s, e, u, i, warm, phone) => {
    if (warm) { for (const v of [0, .15, .3, .45, .6, .75, .9, 1, 0]) { place(s.cam, v); for (let k = 0; k < 4; k++) { r.render(c, dpr, 50); await sleep(15); await settle(); } } if (s.wait) await wait(s); else lead = null; planes(); for (let k = 0; k < 45; k++) { clock += s.rate / 30; r.env.time += 1 / 30; Object.assign(r.env, e); r.render(c, dpr, 33); if (s.follow) follow(); } await settle(); }
    clock += s.rate / 30; r.env.time += 1 / 30; Object.assign(r.env, e); const held = [c.x, c.y]; place(s.cam, u); if (s.follow && lead) [c.x, c.y] = held;
    if (s.follow && lead) { r.render(c, dpr, 0); follow(); }
    r.render(c, dpr, 33); if (r.tiles.loading) { await settle(); r.render(c, dpr, 1); }
    x.imageSmoothingQuality = 'high'; x.drawImage(m.renderer.device.canvas, 0, 0, OW, OH);
    if (phone) {
      const img = new Image(); img.src = 'data:image/jpeg;base64,' + phone; await img.decode();
      x.fillStyle = 'rgba(40,24,14,.28)'; x.fillRect(0, 0, OW, OH);
      const h = 930, w = h * img.width / img.height, px = wide ? 1180 : 590, py = 75, R = 58;
      x.save(); x.shadowColor = 'rgba(30,14,6,.6)'; x.shadowBlur = 70; x.shadowOffsetY = 26; x.fillStyle = '#17120f'; x.beginPath(); x.roundRect(px - 15, py - 15, w + 30, h + 30, R + 14); x.fill(); x.restore();
      x.save(); x.beginPath(); x.roundRect(px, py, w, h, R); x.clip(); x.drawImage(img, px, py, w, h); x.restore();
      const a = s.text ? 1 : 0; x.save(); x.translate(wide ? -310 : -245, -400); const size = wide ? 104 : 88, lines = s.text.split('\n'); lines.forEach((t, k) => caption(t, Math.min(1, Math.max(0, (u - .06) / .08)) * a, 985 + (k - (lines.length - 1) / 2) * size * 1.12, size)); x.restore();
    } else if (s.text) { const [p, q] = s.at, f = .4 / s.secs; caption(s.text, s.hold ? (s.id === 'f1' ? Math.min(1, u / .35) : s.id === 'f3' ? Math.min(1, (1 - u) / .12) : 1) : Math.min(1, Math.max(0, (u - p) / f)) * Math.min(1, Math.max(0, (q - u) / (f * .6)))); }
    if (s.end) { const a = smooth(Math.min(1, Math.max(0, (u - .38) / .16))); x.fillStyle = `rgba(12,16,34,${.4 * a})`; x.fillRect(0, 0, OW, OH); caption('Clay Map', a, 540, wide ? 190 : 200); caption('map.nateparrott.com', a, 650, 62); caption('Map data © OpenStreetMap contributors · Transit MTA · Planes adsb.lol', a * .8, 1030, 26); }
    return out.toDataURL('image/jpeg', .93).split(',')[1];
  };
  return 'ok ' + m.live.data.trips.length + ' trains';
};
