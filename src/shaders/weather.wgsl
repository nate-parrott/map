//#include common
// Screen-space weather: rain, snow, drifting fog. Drawn over the map, under the labels.
@group(1) @binding(4) var grain_tex: texture_2d<f32>;
@group(1) @binding(5) var grain_smp: sampler;
struct VOut { @builtin(position) pos: vec4<f32>, @location(0) px: vec2<f32> };
@vertex fn vs_main(@builtin(vertex_index) id: u32) -> VOut {
  var o: VOut;
  let c = vec2<f32>(f32((id << 1u) & 2u), f32(id & 2u));
  o.pos = vec4<f32>(c * 2.0 - 1.0, 0.0, 1.0);
  o.px = vec2<f32>(c.x, 1.0 - c.y) * frame.viewport.xy;
  return o;
}
fn rnd(p: vec2<f32>) -> f32 { return fract(sin(dot(p, vec2<f32>(127.1, 311.7))) * 43758.547); }
fn rain(px: vec2<f32>, size: vec2<f32>, speed: f32, seed: f32) -> f32 {
  let slant = vec2<f32>(px.x + px.y * 0.16, px.y);
  var q = slant / size;
  let col = floor(q.x);
  q.y -= frame.env.x * speed * (0.8 + rnd(vec2<f32>(col, seed)) * 0.5) + rnd(vec2<f32>(col, seed + 3.0)) * 9.0;
  let cell = vec2<f32>(col, floor(q.y));
  if (rnd(cell + seed) > 0.55 * frame.fall.x) { return 0.0; }
  let f = fract(q) - vec2<f32>(0.2 + 0.6 * rnd(cell + seed * 2.0), 0.0);
  return smoothstep(1.1 / size.x, 0.0, abs(f.x)) * smoothstep(0.0, 0.25, f.y) * smoothstep(0.62, 0.35, f.y);
}
fn flakes(px: vec2<f32>, size: f32, speed: f32, seed: f32) -> f32 {
  let t = frame.env.x;
  var q = px / size + vec2<f32>(sin(t * 0.4 + seed + px.y * 0.004) * 0.5 - t * 0.12 * frame.sky.z, -t * speed);
  let cell = floor(q);
  let h = rnd(cell + seed);
  if (h > 0.6 * frame.fall.y) { return 0.0; }
  let o = vec2<f32>(rnd(cell + seed + 1.7), rnd(cell + seed + 5.1)) * 0.6 + 0.2;
  let r = min(0.05 + 0.06 * rnd(cell + seed + 9.0), 3.4 / size);
  return smoothstep(r, r * 0.35, length(fract(q) - o));
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  let night = frame.env.y;
  var c = vec3<f32>(0.0);
  var a = 0.0;
  if (frame.sky.y > 0.01) {
    let t = frame.env.x;
    let m = textureSampleLevel(grain_tex, grain_smp, i.px / 900.0 + vec2<f32>(t * 0.006, t * 0.002), 1.0).r
          + textureSampleLevel(grain_tex, grain_smp, i.px / 520.0 - vec2<f32>(t * 0.009, 0.0), 1.0).r;
    let up = 1.0 - i.px.y / frame.viewport.y;
    a = frame.sky.y * clamp(0.18 + (m - 0.8) * 1.1 + up * 0.35, 0.0, 0.82);
    c = mix(vec3<f32>(0.90, 0.91, 0.92), vec3<f32>(0.20, 0.23, 0.31), night) * a;
  }
  if (frame.fall.x > 0.01) {
    let r = rain(i.px, vec2<f32>(13.0, 120.0), 6.5, 1.0) * 0.36 + rain(i.px, vec2<f32>(19.0, 170.0), 5.8, 7.0) * 0.44 + rain(i.px, vec2<f32>(29.0, 250.0), 5.0, 13.0) * 0.5;
    let rc = mix(vec3<f32>(0.88, 0.94, 1.0), vec3<f32>(0.55, 0.64, 0.80), night);
    c = c * (1.0 - r) + rc * r; a = a + r * (1.0 - a);
  }
  if (frame.fall.y > 0.01) {
    let s = max(max(flakes(i.px, 34.0, 1.3, 2.0) * 0.8, flakes(i.px, 58.0, 1.0, 11.0) * 0.9), flakes(i.px, 96.0, 0.75, 23.0));
    c = c * (1.0 - s) + mix(vec3<f32>(1.0), vec3<f32>(0.78, 0.83, 0.95), night) * s; a = a + s * (1.0 - a);
  }
  return vec4<f32>(c, a);
}
