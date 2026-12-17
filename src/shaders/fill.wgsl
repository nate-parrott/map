//#include common
@group(1) @binding(4) var grain_tex: texture_2d<f32>;
@group(1) @binding(5) var grain_smp: sampler;

struct VOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) color: vec3<f32>,
  @location(1) world: vec2<f32>,
  @location(2) @interpolate(flat) pattern: u32,
};
@vertex fn vs_main(@location(0) pos: vec2<i32>, @location(1) kind: vec4<u32>) -> VOut {
  var o: VOut;
  let w = tile_to_world(vec2<f32>(pos) / 8192.0);
  o.pos = frame.view_proj * vec4<f32>(w, 0.0, 1.0);
  o.color = frame.fill_color[kind.x].rgb;
  o.pattern = u32(frame.fill_style[kind.x].x);
  o.world = w;
  return o;
}
fn grain4(xy: vec2<f32>, k: f32) -> vec4<f32> {
  if (frame.fall.w < 0.5) { return vec4<f32>(0.5); }
  let a = textureSample(grain_tex, grain_smp, (xy * frame.grain_a.z + frame.grain_a.xy) * k);
  let b = textureSample(grain_tex, grain_smp, (xy * frame.grain_b.z + frame.grain_b.xy) * k);
  return mix(a, b, frame.grain_a.w);
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  if (!world_in_part(i.world)) { discard; }
  let big = grain4(i.world, 1.0);
  let fine = grain4(i.world, 4.0);
  var c = i.color;
  if (i.pattern == 1u) {
    // Water: kneaded swirls plus a soft glint, all baked into the surface normal.
    // Two layers of swell slide across each other.
    let t = frame.env.x;
    let w1 = grain4(i.world + vec2<f32>(t * 5.0, t * 2.2), 1.0);
    let w2 = grain4(i.world - vec2<f32>(t * 3.1, t * 4.6), 4.0);
    let n = (w1.ba - 0.5) * 1.6 + (w2.ba - 0.5) * 0.7;
    let lit = dot(n, frame.sun_dir.xy);
    c = mix(c, c * vec3<f32>(0.80, 0.92, 0.98), smoothstep(0.35, 0.75, big.r));
    c += vec3<f32>(0.9, 1.0, 1.0) * lit * mix(0.14, 0.06, frame.env.y);
    c += vec3<f32>(0.12) * smoothstep(0.62, 0.80, lit + w1.r * 0.45) * (1.0 - frame.env.y * 0.5);
  } else if (i.pattern == 2u) {
    c *= 1.0 + (big.r - 0.5) * 0.22 + (fine.g - 0.5) * 0.14;
    c = mix(c, c * vec3<f32>(1.07, 1.03, 0.82), smoothstep(0.45, 0.7, big.g) * 0.7);
  } else if (i.pattern == 3u) {
    c *= 1.0 + (fine.r - 0.5) * 0.10;
  } else if (i.pattern == 4u) {
    c *= 1.0 + (fine.g - 0.5) * 0.16 + (big.r - 0.5) * 0.1;
  } else {
    c *= 1.0 + (big.r - 0.5) * 0.07 + (fine.g - 0.5) * 0.06;
  }
  if (frame.sky.w > 0.0) { c = mix(c, vec3<f32>(dot(c, vec3<f32>(0.30, 0.59, 0.11))) * vec3<f32>(0.94, 0.95, 1.0), frame.sky.w * 0.55); }
  return vec4<f32>(c, 1.0);
}
