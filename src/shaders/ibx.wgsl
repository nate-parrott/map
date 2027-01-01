//#include common
//#include elevation
// A railway that isn't built yet, as a ghost of ruby glass: see engine/ibx.ts. Drawn a few times over, each with its own draw.misc.x:
//   0 the glass (its depth first, so that only its outside shows), 1 what of it is behind houses, 2 the light it throws on the ground
//   draw.origin.w: how much of it there is; draw.size: px to a unit of ext, metres between two gleams, how far on to half as many
//   draw.misc.y: px the light reaches to either side; z: px to the metre
struct VOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) world: vec3<f32>,
  @location(1) normal: vec3<f32>,
  @location(2) about: vec4<f32>,   // metres along the line; how strong, above 1 = pointed at; 0 line, 1 station, 2 train; -1..1 across
  @location(3) ground: vec2<f32>,
};
@vertex fn vs_main(@location(0) pos: vec2<f32>, @location(1) ext: vec3<f32>, @location(2) normal: vec3<f32>, @location(3) about: vec4<f32>) -> VOut {
  var o: VOut;
  let c = tile_to_world(pos);
  var w = vec3<f32>(c, height_at(c));
  if (draw.misc.x == 2.0) {
    w += vec3<f32>(ext.xy * draw.misc.y, 0.3);
    w -= vec3<f32>(frame.sun_dir.xy / max(frame.sun_dir.z, 0.3), 0.0) * draw.size.x * 0.9 * (1.0 - frame.env.y);
  } else {
    w += ext * draw.size.x;
  }
  o.world = w;
  o.ground = c;
  o.normal = normal;
  o.about = about;
  o.pos = frame.view_proj * vec4<f32>(w, 1.0);
  return o;
}
fn hash(p: f32) -> f32 { return fract(sin(p * 127.1) * 43758.5453); }
// A slow gleam running along the glass (x), and how much of the line is there at all: it all but goes away between two gleams (y).
fn gleam(at: f32, across: f32, apart: f32) -> vec2<f32> {
  let t = frame.env.x;
  let d = abs(fract(at / apart + across * 0.05 - t * 0.085) - 0.5) * 2.0;
  return vec2<f32>(pow(1.0 - d, 3.0), 1.0 - smoothstep(0.15, 0.9, d + 0.12 * sin(at / apart * 17.0 + t * 0.21)));
}
// Here and there a tiny glint deep in the glass. They keep to their places, and come and go slowly.
fn glints(at: f32, across: f32, wide: f32, ppm: f32) -> f32 {
  let long = exp2(ceil(log2(15.0 / max(ppm, 1e-5))));
  let id = floor(at / long);
  let h = vec3<f32>(hash(id), hash(id + 31.7), hash(id + 77.1));
  let p = vec2<f32>((fract(at / long) - 0.2 - 0.6 * h.x) * long * ppm, (across - (h.y - 0.5) * 1.1) * wide);
  let on = pow(0.5 + 0.5 * sin(frame.env.x * (0.35 + 0.4 * h.z) + h.z * 41.0), 3.5);
  let star = exp(-dot(p, p) * 0.8) + 0.7 * exp(-abs(p.x) * 0.55 - abs(p.y) * 2.6) + 0.7 * exp(-abs(p.y) * 0.55 - abs(p.x) * 2.6);
  return min(star, 1.0) * on * smoothstep(2.0, 4.0, wide);
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  let night = frame.env.y;
  let there = draw.origin.w * ground_share(i.ground);
  let strong = min(i.about.y, 1.0);
  let lit = max(i.about.y - 1.0, 0.0);
  let train = step(1.5, i.about.z);
  let station = step(0.5, i.about.z) - train;
  let line = 1.0 - station - train;
  let across = abs(i.about.w);
  let g = mix(gleam(i.about.x, i.about.w, draw.size.y), gleam(i.about.x, i.about.w, draw.size.y * 2.0), draw.size.z);
  // (on its station and its trains one can count)
  let breath = mix(1.0, mix(0.22, 1.0, g.y), line);
  if (draw.misc.x == 2.0) {
    let fall = 1.0 - across;
    let soft = fall * fall * (3.0 - 2.0 * fall);
    // by day a little red light through the glass, after dark a glow
    let day = vec4<f32>(vec3<f32>(0.86, 0.16, 0.24), 1.0) * ((0.20 + 0.14 * g.x) * soft);
    let dark = vec4<f32>(vec3<f32>(0.95, 0.10, 0.19) * (0.30 + 0.26 * g.x) * soft * soft, 0.05 * soft);
    return mix(day, dark, night) * (there * strong * mix(0.45, 1.0, breath));
  }
  let n = normalize(i.normal);
  let v = normalize(frame.eye.xyz - i.world);
  let sun = frame.sun_dir.xyz;
  // glass is clear where one looks straight through it, and has all its colour along its edges
  let turn = 1.0 - abs(dot(n, v));
  let thin = 1.0 - smoothstep(1.2, 3.0, draw.size.x);   // far out it is too thin to have an inside
  let rim = mix(max(pow(turn, 2.5), smoothstep(0.62, 1.0, across)), 0.6, thin * line);
  let half = normalize(sun + v);
  let shine = pow(max(dot(n, half), 0.0), 60.0);
  let sheen = pow(max(dot(n, half), 0.0), 9.0);
  let deep = mix(vec3<f32>(0.64, 0.01, 0.11), vec3<f32>(0.80, 0.04, 0.16), night);
  let clear = mix(vec3<f32>(0.97, 0.16, 0.27), vec3<f32>(0.95, 0.10, 0.20), night);
  let pale = mix(vec3<f32>(1.0, 0.84, 0.82), vec3<f32>(1.0, 0.66, 0.66), night);
  var c = mix(clear, deep, rim);
  var a = mix(0.17, 0.66, rim);
  // a station and a train are of thicker glass
  a = mix(a, 0.34 + 0.42 * rim, station);
  c = mix(c, mix(vec3<f32>(1.0, 0.60, 0.58), deep, rim * 0.75), train);
  a = mix(a, 0.70 + 0.20 * rim, train);
  // where the surface turns away the light catches its edge
  c = mix(c, vec3<f32>(1.0, 0.74, 0.72), 0.75 * smoothstep(0.80, 0.97, turn) * (1.0 - line));
  let pane = train * smoothstep(0.10, 0.20, n.z) * (1.0 - smoothstep(0.52, 0.62, n.z));
  c = mix(c, mix(vec3<f32>(1.0, 0.86, 0.82), vec3<f32>(1.0, 0.76, 0.56), night), 0.7 * pane);
  a *= breath;
  // the light in it
  // (and a fine bright line along one shoulder, as on any glass rod)
  let streak = line * (1.0 - thin) * (1.0 - smoothstep(0.04, 0.15, abs(i.about.w * sign(dot(n.xy, sun.xy) * i.about.w + 1e-6) - 0.5)));
  let light = clamp(0.62 * streak * breath + (0.16 * sheen + 0.60 * shine) * breath + g.x * (0.55 - 0.20 * station - 0.35 * train), 0.0, 1.0);
  c = mix(c, pale, light);
  a = max(a, mix(a, 0.80, light));
  let spark = glints(i.about.x, i.about.w, draw.size.x, draw.misc.z) * line * mix(0.4, 1.0, breath);
  c = mix(c, vec3<f32>(1.0, 0.95, 0.93), spark);
  a = max(a, 0.95 * spark);
  c += vec3<f32>(0.14, 0.12, 0.12) * lit;
  a = min(a + 0.10 * lit, 0.97) * there * strong;
  if (draw.misc.x == 1.0) { a *= mix(0.30, 0.10, smoothstep(14.6, 16.0, frame.params.x)) * (1.0 - spark); }
  // (letting a little more through than its colour takes keeps it red over a dark track bed)
  return vec4<f32>(min(c, vec3<f32>(1.0)) * a, a * (1.0 - 0.28 * line));
}
