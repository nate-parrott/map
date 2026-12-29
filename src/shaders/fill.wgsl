//#include common
@group(1) @binding(4) var grain_tex: texture_2d<f32>;
@group(1) @binding(5) var grain_smp: sampler;
@group(1) @binding(8) var mirror_tex: texture_2d<f32>;
@group(1) @binding(9) var mirror_smp: sampler;

struct VOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) color: vec3<f32>,
  @location(1) world: vec2<f32>,
  @location(2) @interpolate(flat) pattern: u32,
  @location(3) on_tile: vec2<f32>,
};
@vertex fn vs_main(@location(0) pos: vec2<i32>, @location(1) kind: vec4<u32>) -> VOut {
  var o: VOut;
  let w = tile_to_world(vec2<f32>(pos) / 8192.0);
  o.pos = frame.view_proj * vec4<f32>(w, 0.0, 1.0);
  o.color = frame.fill_color[kind.x].rgb;
  o.pattern = u32(frame.fill_style[kind.x].x);
  o.world = w;
  o.on_tile = vec2<f32>(pos) / 8192.0;
  return o;
}
fn grain4(xy: vec2<f32>, k: f32) -> vec4<f32> {
  if (frame.fall.w < 0.5) { return vec4<f32>(0.5); }
  let a = textureSample(grain_tex, grain_smp, (xy * frame.grain_a.z + frame.grain_a.xy) * k);
  let b = textureSample(grain_tex, grain_smp, (xy * frame.grain_b.z + frame.grain_b.xy) * k);
  return mix(a, b, frame.grain_a.w);
}
// The same for water, which moves: each octave drifts by its own texels, not by px on the map, or zooming would drag the
// swell along with it. Where two octaves mix they'd flatten each other, so the mix is as strong as either.
fn swell(xy: vec2<f32>, k: f32, drift: vec2<f32>) -> vec4<f32> {
  if (frame.fall.w < 0.5) { return vec4<f32>(0.5); }
  let a = textureSample(grain_tex, grain_smp, (xy * frame.grain_a.z + frame.grain_a.xy) * k + drift);
  let b = textureSample(grain_tex, grain_smp, (xy * frame.grain_b.z + frame.grain_b.xy) * k + drift);
  let f = frame.grain_a.w;
  return 0.5 + (mix(a, b, f) - 0.5) / sqrt(f * f + (1.0 - f) * (1.0 - f));
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  let share = ground_share(i.world);
  if (share <= 0.0 || !world_in_part(i.world)) { discard; }
  let big = grain4(i.world, 1.0);
  let fine = grain4(i.world, 4.0);
  var c = i.color;
  if (i.pattern == 1u) {
    // Water: kneaded swirls plus a soft glint, all baked into the surface normal.
    // Two layers of swell slide across each other.
    let t = frame.env.x;
    let w1 = swell(i.world, 1.0, fract(t * vec2<f32>(0.020, 0.0086)));
    let w2 = swell(i.world, 4.0, -fract(t * vec2<f32>(0.048, 0.072)));
    let n = (w1.ba - 0.5) * 1.6 + (w2.ba - 0.5) * 0.7;
    let lit = dot(n, frame.sun_dir.xy);
    c = mix(c, c * vec3<f32>(0.80, 0.92, 0.98), smoothstep(0.35, 0.75, big.r));
    c += vec3<f32>(0.9, 1.0, 1.0) * lit * mix(0.14, 0.035, frame.env.y);
    c += vec3<f32>(0.12) * smoothstep(0.62, 0.80, lit + w1.r * 0.45) * (1.0 - frame.env.y * 0.75);
    if (frame.cloud_b.w > 0.0) {
      // What stands by the water, upside down, broken up by the swell and drawn out downwards.
      let night = frame.env.y;
      let at = i.pos.xy + n * vec2<f32>(12.0, 20.0) * frame.params.z;
      let reach = mix(3.0, 9.0, night) * frame.params.z;
      let one = 1.0 / (frame.viewport.xy * frame.params.z);
      var m = vec4<f32>(0.0);
      for (var k = -2.0; k <= 2.1; k += 1.0) {
        m += textureSampleLevel(mirror_tex, mirror_smp, (at + vec2<f32>(k * n.y * 3.0, k * reach)) * one, 0.0) * (0.28 - abs(k) * 0.04);
      }
      m /= 1.16;
      // the sky, more of it the flatter one looks along the water
      let v = normalize(frame.eye.xyz - vec3<f32>(i.world, 0.0));
      let flat_on = pow(1.0 - clamp(dot(v, normalize(vec3<f32>(n * 0.5, 1.0))), 0.0, 1.0), 2.0);
      c += mix(vec3<f32>(0.10, 0.12, 0.10), vec3<f32>(0.05, 0.10, 0.22), night) * flat_on * (1.0 - m.a);
      // moonlight on the crests
      let glint = smoothstep(0.50, 0.95, dot(n, normalize(frame.sun_dir.xy)) + w2.r * 0.45);
      c += vec3<f32>(0.30, 0.40, 0.62) * glint * smoothstep(0.7, 1.0, night) * 0.35;
      let seen = m.rgb / max(m.a, 0.001);
      c = mix(c, seen, m.a * mix(0.46, 0.55, night) * (0.8 + 0.4 * w2.g));
      c += seen * seen * vec3<f32>(1.0, 0.86, 0.66) * m.a * night * (0.75 + glint);
    }
  } else if (i.pattern == 2u) {
    c *= 1.0 + (big.r - 0.5) * 0.22 + (fine.g - 0.5) * 0.14;
    c = mix(c, c * vec3<f32>(1.07, 1.03, 0.82), smoothstep(0.45, 0.7, big.g) * 0.7);
  } else if (i.pattern == 3u) {
    c *= 1.0 + (fine.r - 0.5) * 0.10;
  } else if (i.pattern >= 6u) {
    // Furrows, fixed to the ground like the marks on a line (see beat in line.wgsl), and like them more as one comes closer.
    // Both directions cross a tile in whole halves, so neighbouring tiles meet.
    let across = select(i.on_tile.x + i.on_tile.y * 0.5, i.on_tile.y - i.on_tile.x * 0.5, i.pattern == 7u) * draw.origin.z;
    let level = frame.params.x + 9.0 - log2(7.0);
    let period = 512.0 * exp2(frame.params.x - floor(level));
    let wobble = (fine.g - 0.5) * 0.25;
    let ridge = mix(0.5 + 0.5 * cos((across / period + wobble) * 6.2832), 0.5 + 0.5 * cos((across / period + wobble) * 12.5664), smoothstep(0.2, 1.0, fract(level)));
    c *= 0.90 + 0.17 * ridge + (big.r - 0.5) * 0.20;
    c = mix(c, c * vec3<f32>(0.93, 1.06, 0.86), smoothstep(0.45, 0.7, big.g) * 0.7);
  } else if (i.pattern == 4u) {
    c *= 1.0 + (fine.g - 0.5) * 0.16 + (big.r - 0.5) * 0.1;
  } else {
    c *= 1.0 + (big.r - 0.5) * 0.07 + (fine.g - 0.5) * 0.06;
  }
  if (frame.sky.w > 0.0) { c = mix(c, vec3<f32>(dot(c, vec3<f32>(0.30, 0.59, 0.11))) * vec3<f32>(0.94, 0.95, 1.0), frame.sky.w * 0.55); }
  return vec4<f32>(c, 1.0) * share;
}
