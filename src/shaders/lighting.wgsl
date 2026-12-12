@group(1) @binding(0) var shadow_tex: texture_depth_2d;
@group(1) @binding(1) var shadow_smp: sampler_comparison;
@group(1) @binding(2) var occl_tex: texture_2d<f32>;
@group(1) @binding(3) var occl_smp: sampler;
@group(1) @binding(4) var grain_tex: texture_2d<f32>;
@group(1) @binding(5) var grain_smp: sampler;

fn shadow_tap(p: vec3<f32>, o: vec2<f32>) -> f32 {
  return textureSampleCompareLevel(shadow_tex, shadow_smp, p.xy + o * frame.sun_dir.w, p.z);
}
fn shadow_wide(world: vec3<f32>) -> f32 {
  if (frame.fall.z < 0.5) { return 1.0; }
  if (frame.fall.z < 1.5) { return shadow_narrow(world); }
  let p = (frame.light_uv * vec4<f32>(world, 1.0)).xyz;
  var s = 0.0;
  for (var y = -1.0; y <= 1.1; y += 1.0) {
    for (var x = -1.0; x <= 1.1; x += 1.0) {
      s += shadow_tap(p, vec2<f32>(x + y * 0.35, y - x * 0.35) * 2.5);
    }
  }
  return s / 9.0;
}
fn shadow_narrow(world: vec3<f32>) -> f32 {
  if (frame.fall.z < 0.5) { return 1.0; }
  let p = (frame.light_uv * vec4<f32>(world, 1.0)).xyz;
  return (shadow_tap(p, vec2<f32>(-1.4, -0.5)) + shadow_tap(p, vec2<f32>(0.5, -1.4))
        + shadow_tap(p, vec2<f32>(1.4, 0.5)) + shadow_tap(p, vec2<f32>(-0.5, 1.4))) * 0.25;
}
// rgb: premultiplied average colour of nearby geometry; a: blurred height in px.
fn occlusion(xy: vec2<f32>) -> vec4<f32> {
  let uv = (frame.occl_uv * vec4<f32>(xy, 0.0, 1.0)).xy;
  let s = textureSampleLevel(occl_tex, occl_smp, uv, 0.0);
  return vec4<f32>(s.rgb, s.a * frame.params.y);
}
// Faint shade of passing clouds, locked to the map and drifting with the wind.
fn cloud_shade(xy: vec2<f32>) -> f32 {
  if (frame.sky.x * (1.0 - frame.env.y) < 0.12) { return 1.0; }
  let a = textureSampleLevel(grain_tex, grain_smp, xy * frame.cloud_a.z + frame.cloud_a.xy, 1.0).r;
  let b = textureSampleLevel(grain_tex, grain_smp, xy * frame.cloud_b.z + frame.cloud_b.xy, 1.0).r;
  let n = mix(a, b, frame.cloud_a.w);
  return 1.0 - smoothstep(0.46, 0.72, n) * frame.sky.x * 0.13 * (1.0 - frame.env.y);
}
// Zoom-stable clay grain: two octaves locked to the map, cross-faded by zoom fraction.
fn grain(xy: vec2<f32>) -> vec4<f32> {
  if (frame.fall.w < 0.5) { return vec4<f32>(0.5); }
  let a = textureSample(grain_tex, grain_smp, xy * frame.grain_a.z + frame.grain_a.xy);
  let b = textureSample(grain_tex, grain_smp, xy * frame.grain_b.z + frame.grain_b.xy);
  return mix(a, b, frame.grain_a.w);
}
