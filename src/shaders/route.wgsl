//#include common
// Highlighted services: drawn over the trunk lines, pulsing away from the chosen station.
struct VOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) cross: f32,
  @location(1) along: f32,
  @location(2) strength: f32,
  @location(3) color: vec3<f32>,
};
// pos: mercator offset from the map centre; slot: bundle offset in line widths; ext: side normal.
@vertex fn vs_main(@location(0) pos: vec2<f32>, @location(1) slot: vec2<f32>, @location(2) ext: vec2<f32>, @location(3) misc: vec3<f32>, @location(4) color: vec4<f32>) -> VOut {
  var o: VOut;
  let width = draw.size.x;
  let glow = draw.misc.z;
  let hw = width * (0.5 + misc.z * 0.35) + glow * width * (0.6 + misc.z * 1.3);
  var w = tile_to_world(pos) + vec2<f32>(slot.x, -slot.y) * width * 1.02;
  w += vec2<f32>(ext.x, -ext.y) * hw;
  o.pos = frame.view_proj * vec4<f32>(w, 0.0, 1.0);
  o.cross = misc.x;
  o.along = misc.y * draw.origin.z;
  o.strength = misc.z;
  o.color = color.rgb;
  return o;
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  let share = 1.0 - frame.tide.y;
  let d = abs(i.cross);
  if (draw.misc.z > 0.5) {
    let a = (1.0 - d) * (1.0 - d) * i.strength * 0.55;
    return vec4<f32>(i.color * a, a * 0.75) * smoothstep(0.3, 0.6, i.strength) * share;
  }
  let aa = fwidth(d);
  let alpha = (1.0 - smoothstep(1.0 - aa, 1.0, d)) * mix(0.34, 1.0, i.strength);
  let nz = sqrt(max(0.0, 1.0 - d * d));
  var c = mix(i.color * 0.7 + 0.16, i.color * 1.12 + 0.06, i.strength) * (0.75 + 0.3 * nz);
  let wave = fract((i.along - frame.env.x * 46.0) / 92.0);
  c += vec3<f32>(0.55) * smoothstep(0.80, 0.97, wave) * smoothstep(1.0, 0.985, wave) * smoothstep(0.75, 0.3, d) * i.strength;
  return vec4<f32>(c * alpha, alpha) * share;
}
