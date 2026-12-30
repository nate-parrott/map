//#include common
//#include lighting
//#include model_vertex
//#include elevation
struct VOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) world: vec3<f32>,
  @location(1) normal: vec3<f32>,
  @location(2) color: vec4<f32>,    // a = ao
  @location(3) uv: vec2<f32>,
  @location(4) @interpolate(flat) material: u32,
  @location(5) @interpolate(flat) seed: f32,
  @location(6) @interpolate(flat) mark: vec4<f32>,
  @location(8) @interpolate(flat) opacity: f32,
  @location(7) cut: vec2<f32>,      // 1 where the model was cut off here; px below its cut
  @location(9) spot: vec4<f32>,     // where on the building, metres from its middle; the same without signs
  @location(10) @interpolate(flat) kit: vec4<f32>,  // 1 on what may be a flat roof, 0.5 if it is an oblong, on walls minus the storeys; cos, sin of its turn; px per metre
  @location(11) @interpolate(flat) plot: vec4<f32>, // middle of the footprint, and from there to its edges, px
};
@vertex fn vs_main(v: VIn) -> VOut {
  var o: VOut;
  let whole = model_whole(v);
  o.opacity = mix(1.0, smoothstep(0.0, 0.85, grow_factor(v.ipos.w)), frame.rise.x);
  let top = cut_height(v);
  o.world = vec3<f32>(whole.xy, min(whole.z, top));
  o.cut = vec2<f32>(select(0.0, 1.0, whole.z > top), top - o.world.z);
  o.world.z -= sunk(v);
  // Keep the lighting and shadow coordinates relative to the ground.
  // Foundations follow the slope while the upper storeys stay level.
  let origin = tile_to_world(v.ipos.xy);
  let base = height_at(origin);
  let foot = height_at(o.world.xy);
  let lift = mix(foot, base, smoothstep(0.0, max(3.0, abs(foot-base)*2.0), o.world.z));
  let raised = o.world + vec3<f32>(0.0,0.0,lift);
  o.pos = frame.view_proj * vec4<f32>(raised, 1.0);
  o.normal = model_normal(v);
  o.color = vec4<f32>(model_color(v), v.normal.w);
  o.material = u32(v.anchor.w * 127.0 + 0.5);
  var uv = vec2<f32>(v.uv) / 256.0;
  // what is left of a cut wall keeps its windows' size
  if (o.cut.x > 0.0) { uv.y *= top / whole.z; }
  // 1: wall across footprint x, 2: across y - both get whole windows per instance.
  // 5 / 6 are the same for curtain-wall glass (4 = glass with authored uvs).
  if (o.material == 1u || o.material == 5u) { uv *= vec2<f32>(f32(v.iparams.x), f32(v.iparams.z)); }
  if (o.material == 2u || o.material == 6u) { uv *= vec2<f32>(f32(v.iparams.y), f32(v.iparams.z)); }
  if (o.material == 5u || o.material == 6u) { o.material = 4u; }
  if (o.material == 0u && is_leafy(v)) { o.material = 9u; }
  o.mark = vec4<f32>(v.itint.rgb, 1.0 - v.itint.a);
  let spot = v.anchor.xy * v.idims.xy * 0.5 + vec2<f32>(v.offset.xy) / 256.0 * v.idims.w;
  o.spot = vec4<f32>(spot, abs(spot));
  let flat_top = o.material == 0u && v.idims.z > 0.0 && v.anchor.z > 0.99 && v.color.a > 0.12 && v.iparams.x < 252u;
  // (walk-ups, prewars and slabs have a notched roof, known by its height above the walls)
  let deck = v.color.a > 0.8 || (v.color.a < 0.45 && (v.offset.z == 51 || v.offset.z == 77)) || v.offset.z == 102;
  let storeys = select(0.0, f32(v.iparams.z), v.idims.z > 0.0 && v.iparams.x < 252u);
  o.kit = vec4<f32>(select(-storeys, select(0.5, 1.0, deck), flat_top), cos(v.ipos.z), sin(v.ipos.z), draw.size.x * v.idims.w);
  let half_plot = model_dims(v).xy;
  o.plot = vec4<f32>(origin + vec2<f32>(-sin(v.ipos.z), cos(v.ipos.z)) * half_plot.y, half_plot);
  o.uv = uv;
  o.seed = f32(v.iparams.w);
  if (v.iparams.x >= 252u) {
    // What's on (252), pins (255), venue buildings (254) and trains (253) keep their place on screen but test depth as if nearer, so buildings
    // never hide them. What's on gets a sliver of depth to itself, right in front of the lens: the blur tells from it how far away it really stands (see lens.wgsl).
    if (v.iparams.x == 255u || v.iparams.x == 252u) { o.seed = -1.0; } else { o.seed += 1000.0; }
    let to_eye = frame.eye.xyz - raised;
    let nearest = length(frame.eye.xyz) * 0.25;
    let share = select(select(select(4.0, 46.0, v.iparams.x == 254u), 110.0, v.iparams.x == 255u) / length(to_eye), 1.0 - nearest * (1.01 + 0.04 * (o.pos.w / nearest - 1.0) / 11.0) / o.pos.w, v.iparams.x == 252u);
    let toward = frame.view_proj * vec4<f32>(raised + to_eye * share, 1.0);
    o.pos.z = toward.z / toward.w * o.pos.w;
  }
  return o;
}
fn hash(p: vec2<f32>) -> f32 {
  return fract(sin(dot(p, vec2<f32>(12.9898, 78.233))) * 43758.547);
}
// Signed distance to a rounded box.
fn pane(q: vec2<f32>, half_size: vec2<f32>, r: f32) -> f32 {
  let e = abs(q) - half_size + r;
  return length(max(e, vec2<f32>(0.0))) + min(max(e.x, e.y), 0.0) - r;
}
struct Roof { base: vec3<f32>, n: vec3<f32>, sun: f32, ao: f32, glow: f32, gloss: f32 };
// Where a ray through a box comes in and goes out. `d` is per metre of height.
fn through(p: vec2<f32>, d: vec2<f32>, half_size: vec2<f32>) -> vec2<f32> {
  let k = 1.0 / select(d, vec2<f32>(1e-3), abs(d) < vec2<f32>(1e-3));
  let a = -p * k; let b = abs(k) * half_size;
  return vec2<f32>(max(a.x - b.x, a.y - b.y), min(a.x + b.x, a.y + b.y));
}
// A flat roof: sunk behind its parapet, with a surface of its own and a few things standing about.
// All of it is seen through the top face, so it costs no triangles. p, ext: metres from the middle, and
// from the middle to the edge; px: metres per pixel; v, l: to the eye and the sun, in the building's own axes.
fn roof(p: vec2<f32>, ext: vec2<f32>, px: f32, v: vec3<f32>, l: vec3<f32>, seed: f32, wall: vec3<f32>, g: vec4<f32>) -> Roof {
  var o: Roof;
  o.n = vec3<f32>(0.0, 0.0, 1.0); o.sun = 1.0; o.ao = 1.0; o.glow = 0.0; o.gloss = 0.0;
  let h = fract(seed * 0.618034);
  let near = 1.0 - smoothstep(0.16, 0.7, px);
  // gravel, tar, silver paint, the wall's own clay
  var skin = vec3<f32>(0.44, 0.36, 0.27);
  if (h > 0.18) { skin = vec3<f32>(0.27, 0.19, 0.15); }
  if (h > 0.34) { skin = vec3<f32>(0.70, 0.60, 0.46); }
  if (h > 0.46) { skin = mix(wall, vec3<f32>(0.52, 0.25, 0.13), 0.22); }
  o.base = mix(wall, skin, 0.70 * near);
  let fade = 1.0 - smoothstep(0.20, 0.42, px);
  if (fade <= 0.0) { return o; }
  let far_out = o.base;
  let deep = 0.7;
  let inner = ext - 0.25;
  let look = -v.xy / max(v.z, 0.3);
  let sun = l.xy / max(l.z, 0.3);
  let q = p + look * deep;
  let rim = max(abs(p.x) - inner.x, abs(p.y) - inner.y);
  let past = max(abs(q.x) - inner.x, abs(q.y) - inner.y);
  // laid in strips, some patched since
  let along = step(ext.x, ext.y);
  let u = select(q, q.yx, along > 0.5); let eu = select(inner, inner.yx, along > 0.5);
  let strips = max(1.0, round(eu.y / 1.1));
  let w = (u.y / eu.y * 0.5 + 0.5) * strips;
  let seam = abs(fract(w + 0.5) - 0.5) * 2.0 * eu.y / strips;
  let lap = floor(u.x / 4.5 + fract(floor(w) * 0.618 + h * 7.0) * 3.0);
  o.base *= 0.93 + 0.13 * hash(vec2<f32>(lap + seed, floor(w))) + (g.r - 0.5) * 0.35;
  o.base *= 1.0 - 0.22 * (1.0 - smoothstep(0.03, 0.05 + px, seam)) * clamp(0.12 / px, 0.0, 1.0);
  // shade of the parapet, and the dirt that gathers under it
  let thrown = q + sun * deep;
  o.sun = 1.0 - smoothstep(-px, px, max(abs(thrown.x) - inner.x, abs(thrown.y) - inner.y));
  o.ao = mix(0.66, 1.0, smoothstep(0.0, 1.1, -past));
  // What stands about comes in groups with bare roof between: a row of skylights or vents, or one bigger block.
  let zones = max(vec2<f32>(1.0), floor(eu / vec2<f32>(4.2, 3.6)));
  let size = eu * 2.0 / zones;
  let m = select(p + look * deep * 0.5, (p + look * deep * 0.5).yx, along > 0.5);
  let zone = clamp(floor((m / eu * 0.5 + 0.5) * zones), vec2<f32>(0.0), zones - 1.0);
  let k = hash(zone * 1.7 + seed * 0.61);
  let wide = zones.x * zones.y > 5.0;
  if (k > select(0.30, 0.56, wide) && size.y > 3.2) {
    let k2 = fract(k * 57.0); let k3 = fract(k * 311.0);
    let block = k2 > select(0.80, 0.62, wide) && min(size.x, size.y) > 5.5;
    let skylight = !block && k3 > 0.35;
    var hs = select(vec2<f32>(0.42 + 0.2 * k2, 0.42), vec2<f32>(0.62, 1.0), skylight);
    if (block) { hs = vec2<f32>(1.5 + 0.8 * k3, 1.3); }
    let tall = select(select(0.62, 0.28, skylight), deep, block);
    let pitch = hs.x * 2.0 + 0.75;
    let row = select(min(1.0 + floor(k2 * 5.0), floor((size.x - 1.4) / pitch)), 1.0, block);
    let mid = ((zone + 0.5) / zones * 2.0 - 1.0) * eu + (vec2<f32>(k3, fract(k * 911.0)) - 0.5) * max(size - vec2<f32>(row * pitch, hs.y * 2.0) - 1.6, vec2<f32>(0.0));
    // (nothing of it, nor of its shade, reaches further than this)
    let off = abs(m - mid) - vec2<f32>(row * pitch * 0.5, hs.y);
    if (max(off.x, off.y) < 1.3) {
      let one = clamp(round((m.x - mid.x) / pitch + (row - 1.0) * 0.5), 0.0, row - 1.0) - (row - 1.0) * 0.5;
      let au = mid + vec2<f32>(one * pitch, 0.0);
      let at = select(au, au.yx, along > 0.5); hs = select(hs, hs.yx, along > 0.5);
      let cs = through(q - at, sun, hs);
      o.sun *= 1.0 - clamp((min(cs.y, tall) - max(cs.x, 0.0)) / (0.08 + px), 0.0, 1.0);
      o.ao *= mix(0.72, 1.0, smoothstep(0.0, 0.5, max(abs(q.x - at.x) - hs.x, abs(q.y - at.y) - hs.y)));
      let hit = through(p - at, look, hs);
      let into = max(hit.x, deep - tall);
      let cover = clamp((min(hit.y, deep) - into) / (px * 1.4), 0.0, 1.0);
      if (cover > 0.0) {
        let t = p - at + look * into;
        let top = hit.x < deep - tall;
        var c = mix(vec3<f32>(0.62, 0.60, 0.56), vec3<f32>(0.50, 0.40, 0.32), step(0.6, k3));
        var n = vec3<f32>(0.0, 0.0, 1.0);
        if (top) {
          let edge = max(abs(t.x) - hs.x, abs(t.y) - hs.y);
          if (skylight) {
            let glass = smoothstep(0.0, px, -edge - 0.10) * smoothstep(0.0, px, select(abs(t.y), abs(t.x), along > 0.5) - 0.04);
            c = mix(vec3<f32>(0.72, 0.68, 0.60), vec3<f32>(0.16, 0.27, 0.34), glass);
            o.glow = glass * step(0.45, fract(k2 * 7.0 + one * 0.37)) * cover;
            o.gloss = glass * 0.5 * cover;
          } else {
            let fan = length(t) - min(hs.x, hs.y) * 0.68;
            c *= 1.0 - 0.55 * smoothstep(px, -px, fan) * smoothstep(-px, px, abs(fan + 0.13) - 0.03);
          }
        } else {
          // whichever side it came in by
          let gap = abs(abs(t) - hs);
          if (gap.x < gap.y) { n = vec3<f32>(sign(t.x), 0.0, 0.0); } else { n = vec3<f32>(0.0, sign(t.y), 0.0); }
          c *= 0.85;
        }
        o.base = mix(o.base, c, cover); o.n = mix(o.n, n, cover);
        o.sun = mix(o.sun, 1.0, cover); o.ao = mix(o.ao, 0.95, cover);
      }
    }
  }
  // the parapet's inner face, then its coping
  let inside = smoothstep(-px, px, past);
  if (past > -px && rim < px) {
    var n = vec3<f32>(0.0, -sign(q.y), 0.0);
    if (abs(q.x) - inner.x > abs(q.y) - inner.y) { n = vec3<f32>(-sign(q.x), 0.0, 0.0); }
    o.base = mix(o.base, wall * 0.9, inside); o.n = mix(o.n, n, inside); o.sun = mix(o.sun, 1.0, inside); o.ao = mix(o.ao, 0.8, inside);
    o.glow *= 1.0 - inside;
  }
  let coping = smoothstep(-px, px, rim);
  o.base = mix(mix(o.base, mix(wall, vec3<f32>(0.80, 0.70, 0.56), 0.35), coping), far_out, 1.0 - fade);
  o.n = mix(o.n, vec3<f32>(0.0, 0.0, 1.0), max(coping, 1.0 - fade));
  o.sun = mix(o.sun, 1.0, max(coping, 1.0 - fade)); o.ao = mix(o.ao, 1.0, max(coping, 1.0 - fade));
  o.glow *= (1.0 - coping) * fade;
  return o;
}
// Where the wall before room i stands, in rooms.
fn wall_at(i: f32, many: f32, seed: f32) -> f32 {
  return i + select((hash(vec2<f32>(i, seed * 1.9)) - 0.5) * 0.7, 0.0, i < 0.5 || i > many - 0.5);
}
// One of a row of rooms from -reach to reach: which it is, its middle and half its width. Some are two knocked into one.
fn room_along(at: f32, reach: f32, wide: f32, seed: f32) -> vec3<f32> {
  let many = max(1.0, round(reach * 2.0 / wide));
  let x = clamp((at / reach * 0.5 + 0.5) * many, 0.0, many - 0.001);
  var i = floor(x);
  if (x < wall_at(i, many, seed)) { i -= 1.0; } else if (x >= wall_at(i + 1.0, many, seed)) { i += 1.0; }
  var last = i + 1.0;
  let pair = floor(i * 0.5) * 2.0;
  if (pair + 2.0 <= many && hash(vec2<f32>(pair, seed * 1.3)) > 0.55) { i = pair; last = pair + 2.0; }
  let a = wall_at(i, many, seed); let b = wall_at(last, many, seed);
  return vec3<f32>(i, ((a + b) / many - 1.0) * reach, (b - a) / many * reach);
}
// What the cut lays open: rooms, a storey deep, seen past their walls. Everything above lies flattened in
// this face, so it may only depend on where on the map a pixel is. p, ext: metres; px: metres per pixel.
fn rooms(p: vec2<f32>, ext: vec2<f32>, px: f32, v: vec3<f32>, l: vec3<f32>, seed: f32, clay: vec3<f32>) -> Roof {
  var o: Roof;
  o.n = vec3<f32>(0.0, 0.0, 1.0); o.sun = 1.0; o.ao = 1.0; o.glow = 0.0; o.gloss = 0.0; o.base = clay;
  let turn = ext.y > ext.x;
  let e = select(ext, ext.yx, turn); let m = select(p, p.yx, turn);
  // the room this is in: its middle, half its size, and which it is
  var middle = vec2<f32>(0.0); var half_room = e; var cell = vec2<f32>(0.0);
  // a big floor has rooms along its windows, and the rest open around the lifts
  let big = e.y > 9.0; let row = 5.2;
  let floor_half = e - row;
  let core = select(vec2<f32>(0.0), clamp(floor_half * vec2<f32>(0.5, 0.42), vec2<f32>(1.6), vec2<f32>(11.0, 5.0)), big);
  var office = false;
  if (big) {
    if (abs(m.y) > floor_half.y) {
      let side = sign(m.y); let r = room_along(m.x, e.x, 5.4, seed + side);
      middle = vec2<f32>(r.y, side * (e.y - row * 0.5)); half_room = vec2<f32>(r.z, row * 0.5); cell = vec2<f32>(r.x, side);
    } else if (abs(m.x) > floor_half.x) {
      let side = sign(m.x); let r = room_along(m.y, floor_half.y, 5.4, seed + side * 3.0);
      middle = vec2<f32>(side * (e.x - row * 0.5), r.y); half_room = vec2<f32>(row * 0.5, r.z); cell = vec2<f32>(r.x, side * 3.0);
    } else { half_room = floor_half; cell = vec2<f32>(7.0); office = true; }
  } else {
    // a small one has a passage down the middle, off it if that leaves room for only one row
    let hall = select(0.0, 0.8, e.y > 3.4); let off = select(0.0, (hash(vec2<f32>(seed, 8.1)) - 0.5) * e.y * 0.5, hall > 0.0);
    let y = m.y - off;
    if (hall > 0.0 && abs(y) < hall) { middle.y = off; half_room = vec2<f32>(e.x, hall); }
    else {
      let side = select(1.0, sign(y), hall > 0.0); let r = room_along(m.x, e.x, 4.6, seed + side);
      let a = select(-e.y, off + side * hall, hall > 0.0); let b = select(e.y, side * e.y, hall > 0.0);
      middle = vec2<f32>(r.y, (a + b) * 0.5); half_room = vec2<f32>(r.z, abs(b - a) * 0.5); cell = vec2<f32>(r.x, side);
    }
  }
  let at = select(m - middle, (m - middle).yx, turn);
  let hs = max(select(half_room, half_room.yx, turn) - 0.18, vec2<f32>(0.1));
  let shaft = select(core, core.yx, turn);
  let look = -v.xy / max(v.z, 0.3); let sun = l.xy / max(l.z, 0.3);
  let deep = 1.9;
  let q = at + look * deep;
  let k = hash(cell + seed * 0.73); let k2 = fract(k * 53.0);
  let past = max(abs(q.x) - hs.x, abs(q.y) - hs.y);
  var open = smoothstep(px, -px, max(abs(at.x) - hs.x, abs(at.y) - hs.y));
  var side = smoothstep(-px, px, past);
  var n = vec3<f32>(0.0, -sign(q.y), 0.0);
  if (abs(q.x) - hs.x > abs(q.y) - hs.y) { n = vec3<f32>(-sign(q.x), 0.0, 0.0); }
  let thrown = q + sun * deep;
  var shade = smoothstep(-0.05 - px, 0.05 + px, max(abs(thrown.x) - hs.x, abs(thrown.y) - hs.y));
  var corner = -past;
  var boards = mix(clay * 0.72, vec3<f32>(0.50, 0.33, 0.20), 0.35 + 0.45 * k2);
  if (hash(vec2<f32>(seed, k)) > 0.86) { boards = vec3<f32>(0.42, 0.47, 0.44); }
  // by night: a lamp in the middle of the room, if someone is in
  let awake = 1.0 - frame.lamp_a.w * 0.55;
  var lamp = step(awake, fract(k * 29.0)) * mix(1.0, 0.5, smoothstep(0.5, 3.6, length(q)));
  if (office) {
    boards = mix(vec3<f32>(0.40, 0.25, 0.155), vec3<f32>(0.34, 0.235, 0.165), k2);
    // long tables and rugs, few and far between, and fainter from further off
    let pitch = vec2<f32>(7.6, 5.4);
    let u = select(q, q.yx, turn); let g = floor(u / pitch); let h = hash(g + seed); let rug = h > 0.72;
    let d = abs(u - (g + 0.5) * pitch) - select(vec2<f32>(2.5, 0.95), vec2<f32>(2.2, 1.5), rug);
    // few big floors are lit, brightest out in the open, and never evenly
    lamp = step(1.0 - frame.lamp_a.w * 0.32, fract(k * 29.0)) * mix(0.3, 0.75, smoothstep(0.0, 7.0, corner)) * (0.8 + 0.2 * sin(u.x * 0.21 + seed) * cos(u.y * 0.27 + seed * 1.7));
    let there = smoothstep(px, -px, max(d.x, d.y)) * step(0.32, h) * step(0.8, corner) * mix(0.35, 0.9, smoothstep(0.35, 0.12, px));
    let wood = mix(vec3<f32>(0.74, 0.55, 0.36), vec3<f32>(0.60, 0.40, 0.24), step(0.52, h));
    boards = mix(boards, select(wood, mix(vec3<f32>(0.44, 0.13, 0.09), vec3<f32>(0.17, 0.26, 0.29), step(0.86, h)), rug), there);
    // the lifts: solid, bar their shafts
    let within = max(abs(at.x) - shaft.x, abs(at.y) - shaft.y); let behind = max(abs(q.x) - shaft.x, abs(q.y) - shaft.y);
    let wall = smoothstep(px, -px, behind);
    if (wall > 0.0) { n = vec3<f32>(0.0, sign(at.y), 0.0); if (abs(at.x) - shaft.x > abs(at.y) - shaft.y) { n = vec3<f32>(sign(at.x), 0.0, 0.0); } }
    side = max(side, wall); corner = min(corner, behind);
    shade = max(shade, smoothstep(0.05 + px, -0.05 - px, max(abs(thrown.x) - shaft.x, abs(thrown.y) - shaft.y)));
    let w = select(at, at.yx, turn); let lifts = max(1.0, floor(core.x * 2.0 / 2.6)); let c = (w.x / core.x * 0.5 + 0.5) * lifts;
    let hole = max(abs(fract(c) - 0.5) * core.x * 2.0 / lifts - 0.95, abs(abs(w.y) - core.y * 0.5) - min(0.95, core.y * 0.5 - 0.3));
    let solid = smoothstep(px, -px, within);
    open *= 1.0 - solid;
    o.base = mix(mix(clay, vec3<f32>(0.80, 0.70, 0.56), solid * 0.5), vec3<f32>(0.10, 0.08, 0.08), solid * smoothstep(px, -px, hole) * 0.85);
  } else {
    // a rug here and there
    let rug = step(0.72, fract(k * 7.0)) * step(1.7, min(hs.x, hs.y));
    boards = mix(boards, mix(vec3<f32>(0.60, 0.24, 0.17), vec3<f32>(0.24, 0.36, 0.42), step(0.5, k2)), 0.7 * rug * smoothstep(px, -px, max(abs(q.x) - hs.x * 0.6, abs(q.y) - hs.y * 0.55)));
  }
  o.base = mix(o.base, mix(boards, mix(clay, vec3<f32>(0.85, 0.74, 0.60), 0.5), side), open);
  o.n = mix(o.n, n, side * open);
  o.sun = mix(1.0, mix(1.0 - shade, 0.75, side), open);
  o.ao = mix(1.0, mix(mix(0.6, 0.95, smoothstep(0.0, 1.2, corner)), 0.8, side), open);
  o.glow = open * lamp * mix(0.6 + 0.4 * smoothstep(0.0, 1.6, corner), 0.8, side);
  return o;
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  var n = normalize(i.normal);
  let v = normalize(frame.eye.xyz - i.world);
  var base = i.color.rgb;
  // the cut itself: one flat face of bare clay. All that was above lies flattened in it, so none of it may
  // differ in shade, or it would flicker through.
  let sliced = i.cut.x > 0.999 && i.cut.y < 0.02;
  if (sliced) { n = vec3<f32>(0.0, 0.0, 1.0); base = mix(i.mark.rgb * i.mark.rgb, vec3<f32>(0.66, 0.52, 0.38), 0.62); }
  let baked = select(i.color.a, 1.0, sliced);
  var gloss = 0.10;
  var glow = vec3<f32>(0.0);
  let night = frame.env.y;
  let fw = fwidth(i.uv);
  let g = grain(i.world.xy * 1.6 + vec2<f32>(i.world.z * 1.1, i.world.z * 1.7));
  let l = frame.sun_dir.xyz;
  var local_sun = 1.0;
  var local_ao = 1.0;
  let bend = select(vec4<f32>(0.0), fwidth(i.spot), DETAIL);
  let bent = bend.z + bend.w > max(bend.x, bend.y) * 0.02;
  if (DETAIL && i.kit.x > 0.0 && !sliced && n.z > 0.9 && (i.kit.x > 0.6 || (!bent && min(i.spot.z, i.spot.w) > 2.6))) {
    let c = i.kit.y; let s = i.kit.z;
    let px = max(max(bend.x, bend.y), 1e-3);
    // only a plain oblong has one distance to its edge all over; others go without a parapet
    let ext = select(i.spot.zw, vec2<f32>(400.0), bent);
    let r = roof(i.spot.xy, ext, px, vec3<f32>(v.x * c + v.y * s, v.y * c - v.x * s, v.z), vec3<f32>(l.x * c + l.y * s, l.y * c - l.x * s, l.z), i.seed, base, g);
    let top = smoothstep(0.985, 0.999, n.z);
    base = mix(mix(base, vec3<f32>(0.80, 0.70, 0.56), 0.3), r.base, top);
    n = mix(n, vec3<f32>(r.n.x * c - r.n.y * s, r.n.x * s + r.n.y * c, r.n.z), top);
    local_sun = mix(1.0, r.sun, top); local_ao = mix(1.0, r.ao, top);
    glow += frame.lamp_a.rgb * r.glow * top * night * frame.lamp_b.w * 0.8;
    gloss += r.gloss * top;
  }
  if (DETAIL && sliced && i.kit.w > 0.0 && i.plot.z > 0.5) {
    let c = i.kit.y; let s = i.kit.z; let d = i.world.xy - i.plot.xy;
    let r = rooms(vec2<f32>(d.x * c + d.y * s, d.y * c - d.x * s) / i.kit.w, i.plot.zw / i.kit.w, 0.6 / (i.kit.w * frame.params.z), vec3<f32>(v.x * c + v.y * s, v.y * c - v.x * s, v.z), vec3<f32>(l.x * c + l.y * s, l.y * c - l.x * s, l.z), i.seed, base);
    base = r.base; local_sun = r.sun; local_ao = r.ao;
    n = vec3<f32>(r.n.x * c - r.n.y * s, r.n.x * s + r.n.y * c, r.n.z);
    // (it lights what's there, so floor, walls and tables stay apart)
    glow += mix(frame.lamp_a.rgb, frame.lamp_b.rgb, 0.6) * (r.base * 0.6 + dot(r.base, vec3<f32>(0.2, 0.3, 0.1))) * r.glow * night * frame.lamp_b.w * 0.8;
  }
  if (i.material >= 1u && i.material <= 4u && !sliced) {
    let curtain = i.material == 4u;
    let storeys = -i.kit.x;
    let cell = floor(i.uv);
    let q = fract(i.uv) - vec2<f32>(0.5, 0.48);
    // the street floor of anything tall: more glass, in paler stone
    let street = DETAIL && storeys > 3.5 && cell.y < 0.5 && i.material <= 2u;
    var half_size = select(vec2<f32>(0.27, 0.31), vec2<f32>(0.37, 0.36), street);
    if (curtain) { half_size = vec2<f32>(0.44, 0.44); }
    let r = select(0.07, 0.03, curtain);
    let px = max(max(fw.x, fw.y), 1e-4);
    let sharp = 1.0 - smoothstep(0.35, 0.75, px);      // fade to average when sub-pixel
    let h = hash(cell + i.seed * 3.1);
    let h2 = fract(h * 91.7); let h3 = fract(h * 37.3);
    // sky low to high, with the weather passing over it
    var sheen = 0.5;
    if (DETAIL && curtain) { let back = reflect(-v, n); sheen = textureSampleLevel(grain_tex, grain_smp, i.uv * vec2<f32>(0.021, 0.027) + back.xy * 0.22 + i.seed * 0.37, 1.0).r; }
    var glass: vec3<f32>;
    if (curtain) {
      let up = clamp(i.uv.y / max(storeys, 6.0), 0.0, 1.0);
      glass = mix(vec3<f32>(0.10, 0.22, 0.30), vec3<f32>(0.42, 0.62, 0.72), clamp(up * 0.55 + (h - 0.5) * 0.28 + smoothstep(0.40, 0.66, sheen) * 0.55, 0.0, 1.0));
      glass = mix(glass, base, 0.22);
    } else {
      glass = mix(vec3<f32>(0.06, 0.10, 0.14), vec3<f32>(0.24, 0.36, 0.44), clamp(q.y * 0.9 + 0.35 + (sheen - 0.5) * 1.2, 0.0, 1.0));
    }
    if (!curtain) { glass = mix(glass, vec3<f32>(0.95, 0.60, 0.20), step(0.88, h) * 0.65); }
    // lights come on building by building as it gets dark, and not all of one at once
    var dusk = 0.0;
    if (night > 0.0) { let first = 0.6 * hash(vec2<f32>(i.seed, 4.7)) + 0.15 * h2; dusk = smoothstep(first, first + 0.25, night); }
    let lit = step(1.0 - frame.lamp_a.w * select(1.0, 0.71, curtain), h) * dusk;
    let cover = select(0.30, 0.70, curtain);
    let lamp = mix(frame.lamp_a.rgb, frame.lamp_b.rgb, fract(h * 7.3));
    let shell = base;
    let average = mix(shell, glass, cover);
    if (sharp > 0.0) {
      var wall = shell;
      let near = 1.0 - smoothstep(0.02, 0.06, px);
      if (DETAIL && !curtain) {
        if (street) { wall = mix(wall, vec3<f32>(0.80, 0.70, 0.55), 0.32); }
        // a shallow ledge under each floor, and courses of brick or block once near enough to count them
        let ledge = abs(fract(i.uv.y + 0.5) - 0.5) - select(0.022, 0.05, storeys > 3.5 && cell.y < 1.5 && i.uv.y < 1.5 && i.uv.y > 0.5);
        wall *= 1.0 + smoothstep(px, -px, ledge) * 0.10;
        let bpx = vec2<f32>(fw.x * 6.0, fw.y * 9.0);
        let show = near * (1.0 - smoothstep(0.18, 0.45, max(bpx.x, bpx.y)));
        if (show > 0.0) {
          let brick = i.uv * vec2<f32>(6.0, 9.0);
          let course = floor(brick.y);
          let shove = brick.x + 0.5 * fract(course * 0.5) * 2.0;
          let bond = vec2<f32>(fract(shove), fract(brick.y));
          let joint = max(smoothstep(0.03 + bpx.x, 0.03, min(bond.x, 1.0 - bond.x)), smoothstep(0.06 + bpx.y, 0.06, min(bond.y, 1.0 - bond.y)));
          wall *= 1.0 + show * (0.10 * (hash(vec2<f32>(floor(shove), course)) - 0.5) - 0.13 * joint);
        }
      }
      let hole = pane(q, half_size, r);
      let inside = smoothstep(px * 0.6, -px * 0.6, hole);
      if (!curtain) {
        let trim = smoothstep(px * 0.6, -px * 0.6, hole - 0.07) - inside;
        wall = mix(wall, mix(shell, vec3<f32>(0.92, 0.86, 0.76), 0.6), trim * 0.75);
        // sill
        if (DETAIL && q.y < 0.05 - half_size.y) {
          let sill = pane(q + vec2<f32>(0.0, half_size.y + 0.055), vec2<f32>(half_size.x + 0.07, 0.035), 0.02);
          wall = mix(wall, mix(shell, vec3<f32>(0.95, 0.88, 0.76), 0.7), smoothstep(px * 0.6, -px * 0.6, sill));
        }
      } else { wall = mix(base, vec3<f32>(0.86, 0.88, 0.86), 0.35); }
      if (inside > 0.0) {
        // the pane sits back in the wall: look past the edge of the opening for its sides, and let them cast shade
        let side = vec3<f32>(-i.normal.y, i.normal.x, 0.0) * inverseSqrt(max(dot(i.normal.xy, i.normal.xy), 1e-6));
        let sink = select(0.10, 0.025, curtain) * (1.0 - smoothstep(0.10, 0.28, px));
        var p = q; var clear = inside; var sun = 1.0;
        if (DETAIL && sink > 0.0) {
          let ln = dot(l, n);
          p -= clamp(vec2<f32>(dot(v, side), v.z * 0.8) / max(dot(v, n), 0.22), vec2<f32>(-1.5), vec2<f32>(1.5)) * sink;
          clear *= smoothstep(px * 0.6, -px * 0.6, pane(p, half_size, r));
          sun = smoothstep(px * 0.6 + 0.02, -px * 0.6 - 0.02, pane(p + vec2<f32>(dot(l, side), l.z * 0.8) / max(ln, 0.25) * sink, half_size, r)) * step(0.0, ln);
        }
        if (curtain) {
          // floor slabs between storeys
          glass = mix(glass, base * 0.42, smoothstep(px, -px, abs(p.y + 0.36) - 0.05) * 0.5);
          glow += lamp * lit * clear * frame.lamp_b.w * sharp * (0.8 + 0.4 * h2);
        } else if (DETAIL) {
          // blinds at all heights, and a bar across the sash
          let blind = step(0.42, h2) * smoothstep(-px, px, p.y - (half_size.y - (0.08 + 0.5 * h3) * half_size.y * 2.0)) * select(1.0, 0.0, street);
          glass = mix(glass, mix(vec3<f32>(0.78, 0.70, 0.58), vec3<f32>(0.62, 0.50, 0.42), step(0.7, h3)), blind * 0.72);
          let bar = min(abs(p.y - 0.01), select(10.0, abs(p.x), street || h3 > 0.5));
          glass = mix(glass, vec3<f32>(0.70, 0.63, 0.53), smoothstep(px * 0.6, -px * 0.6, bar - 0.014) * 0.75 * (1.0 - smoothstep(0.05, 0.12, px)));
          glow += lamp * lit * clear * frame.lamp_b.w * (1.0 - 0.35 * blind) * sharp * (0.85 + 0.7 * (0.5 - clamp(length(p - vec2<f32>(0.0, 0.12)) * 1.6, 0.0, 1.0)));
        } else { glow += lamp * lit * clear * frame.lamp_b.w * sharp; }
        // the sides of the opening, lit from below by the sill
        let reveal = shell * mix(0.50, 1.0, smoothstep(0.12, -0.12, p.y - q.y) * step(p.y, -half_size.y + r));
        glass *= mix(1.0, mix(0.55, 1.0, sun), 1.0 - night);
        wall = mix(wall, mix(reveal, glass, clear), inside);
        gloss = mix(gloss, 0.6, clear * sharp);
        n = normalize(n + (vec3<f32>(0.0, 0.0, 0.10) + side * (h2 - 0.5) * select(0.0, 0.05, curtain)) * inside * sharp);
        let fr = pow(1.0 - max(dot(n, v), 0.0), 3.0);
        glow += frame.sky_color.rgb * clear * sharp * (1.0 - night) * fr * select(0.12, 0.28, curtain);
      }
      base = mix(average, wall, sharp);
    } else {
      base = average;
    }
    glow += lamp * dusk * cover * 0.29 * frame.lamp_b.w * (1.0 - sharp);
    // the foot of the wall, where the street's dust and shade gather
    if (DETAIL && storeys > 0.0) { base *= mix(0.80, 1.0, smoothstep(0.0, 3.2 * i.kit.w, i.world.z)); }
  }
  if (i.material == 8u) {
    // Cloud: lit all the way through, brightest where it thins out toward the sky.
    let soft = 0.5 + 0.5 * dot(n, normalize(frame.sun_dir.xyz + vec3<f32>(0.0, 0.0, 0.25)));
    let rim = pow(1.0 - max(dot(n, v), 0.0), 2.5);
    let lo = mix(vec3<f32>(0.70, 0.74, 0.86), vec3<f32>(0.16, 0.19, 0.32), night);
    let hi = mix(vec3<f32>(1.0, 0.99, 0.965), vec3<f32>(0.42, 0.46, 0.62), night);
    // creases between puffs stay in their own soft shade
    var cc = mix(lo, hi, smoothstep(0.05, 0.95, soft) * mix(0.62, 1.0, i.color.a) + rim * 0.22) * mix(vec3<f32>(1.0), normalize(frame.sun_color.rgb + vec3<f32>(0.6)) * 1.73, 0.3);
    cc *= 1.0 - frame.fall.x * 0.18;
    return vec4<f32>(cc, 1.0) * i.opacity;
  }
  // walls pale toward their cut
  if (i.cut.x > 0.0 && !sliced) {
    let fade = i.cut.x * smoothstep(frame.viewport.z * 0.45, 0.0, i.cut.y);
    base = mix(base, vec3<f32>(0.74, 0.60, 0.45), fade * 0.65);
    glow *= 1.0 - fade;
    gloss *= 1.0 - fade;
  }
  // Thumbed-clay surface: low-frequency normal wobble locked to the map.
  n = normalize(n + vec3<f32>(g.ba - 0.5, (g.r - 0.5) * 0.5) * 0.20);
  base *= 0.95 + g.g * 0.10;
  if (i.material == 12u) {
    // where blades go round: thicker towards their tips
    let a = (0.05 + 0.17 * smoothstep(0.1, 0.92, i.uv.x)) * (1.0 - smoothstep(0.95, 1.0, i.uv.x)) * mix(1.0, 0.55, night);
    return vec4<f32>(mix(i.color.rgb, vec3<f32>(0.42, 0.48, 0.66), night), 1.0) * a * i.opacity;
  }
  if (i.material == 10u) {
    // a cockpit: the sky slides over it by day, and by night there is a little light inside
    gloss = 1.2;
    glow += frame.sky_color.rgb * (0.03 + 0.34 * pow(1.0 - max(dot(n, v), 0.0), 2.5)) * (1.0 - night) + vec3<f32>(1.0, 0.56, 0.20) * 0.62 * night * (1.0 - 0.5 * max(n.z, 0.0));
  }
  // (over dark water it would be lost: the moon's edge on it, and some light of its own)
  if (i.material == 13u) { glow += night * (base * (0.22 + 0.5 * pow(1.0 - max(dot(n, v), 0.0), 1.6)) + vec3<f32>(0.42, 0.52, 0.80) * 0.34 * pow(1.0 - max(dot(n, v), 0.0), 3.0)); }
  if (i.material == 11u) { let beat = fract(frame.env.x * 0.62 + i.seed * 0.37); glow += base * (0.15 + 3.0 * smoothstep(0.0, 0.06, beat) * smoothstep(0.30, 0.10, beat)) * mix(0.4, 1.0, night); }
  if (i.material == 7u) { glow += base * (night * 1.5 + 0.12); }
  let snow = frame.env.w * smoothstep(0.35, 0.75, n.z + (g.r - 0.5) * 0.5) * step(0.0, i.seed);
  base = mix(base, vec3<f32>(0.90, 0.93, 0.97), snow);
  base *= 1.0 - frame.env.z * 0.22;
  gloss += frame.env.z * 0.35;
  base = mix(base, i.mark.rgb * i.mark.rgb, i.mark.a * 0.62);
  glow += i.mark.rgb * i.mark.rgb * i.mark.a * 0.16;

  let nl = dot(n, l);
  // A pin may stand inside a bigger building, so it takes no shade from what surrounds it.
  let pinned = i.seed < 0.0 || i.seed >= 1000.0;
  var sh = 1.0;
  // (a wall with its back to the sun gets none either way)
  if (!pinned && nl > -0.45) { sh = mix(shadow_narrow(i.world + n * 2.4), 0.6, frame.signs.w); }
  sh *= cloud_shade(i.world.xy) * local_sun;
  let wrap = clamp((nl + 0.30) / 1.30, 0.0, 1.0);
  let key = wrap * wrap * mix(0.3, 1.0, sh);
  // Warm scatter right at the terminator - the "soft clay" cue.
  let term = exp(-nl * nl * 14.0) * sh * 0.22;

  let oc = occlusion(i.world.xy + n.xy * 7.0);
  let crowd = 1.0 - select(0.62, 0.15, pinned) * smoothstep(-4.0, 34.0, oc.a - i.world.z);
  let ao = baked * crowd * local_ao;
  let sky = mix(frame.bounce_color.rgb, frame.sky_color.rgb, n.z * 0.5 + 0.5);
  let bounce = oc.rgb * (1.0 - baked * 0.4) * 0.5 * select(1.0, 1.0 - night, i.material == 9u);

  var c = base * (frame.sun_color.rgb * (key + term * vec3<f32>(1.0, 0.45, 0.25)) + (sky + bounce * sky) * ao);
  let hv = normalize(l + v);
  c += frame.sun_color.rgb * pow(max(dot(n, hv), 0.0), 22.0) * gloss * sh;
  let fres = pow(1.0 - max(dot(n, v), 0.0), 3.5);
  c += frame.sky_color.rgb * fres * 0.16 * ao;
  // street light climbs the walls, and the moon catches the edges
  let leafy = i.material == 9u;
  if (night > 0.0 && !pinned && !leafy) { c += base * frame.street.rgb * night * exp(-max(i.world.z, 0.0) / mix(24.0, 46.0, frame.params.w)) * (1.0 - 0.7 * abs(n.z)); }
  c += frame.sun_color.rgb * fres * frame.far.w * night * baked * select(1.0, 0.25, leafy);
  if (pinned) { c += base * frame.signs.x * night; }
  c += glow;
  // Gentle filmic shoulder, then display encode.
  c = c * (1.0 + c * 0.10) / (1.0 + c * 0.42);
  c = pow(max(c, vec3<f32>(0.0)), vec3<f32>(1.0 / 2.2)) * 1.06;
  c = max(mix(vec3<f32>(dot(c, vec3<f32>(0.30, 0.59, 0.11))), c, frame.near.w), vec3<f32>(0.0));
  let grey = dot(c, vec3<f32>(0.30, 0.59, 0.11));
  c = mix(c, vec3<f32>(grey) * mix(vec3<f32>(0.92, 0.93, 0.98), vec3<f32>(0.75, 0.8, 0.95), night), frame.sky.w * 0.55 * (1.0 - min(1.0, i.mark.a * 4.0)));
  return vec4<f32>(c, 1.0) * i.opacity;
}
