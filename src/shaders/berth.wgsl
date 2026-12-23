//#include common
// The stretch of line a train is on: a dark slot with round ends, seen where the train itself is not.
struct VOut { @builtin(position) pos: vec4<f32>, @location(0) at: vec2<f32>, @location(1) @interpolate(flat) size: vec2<f32>, @location(2) @interpolate(flat) color: vec4<f32> };
// at: px across and along it; size: its length and half its width; color: a = how much of its train is hidden
@vertex fn vs_main(@location(0) pos: vec2<f32>, @location(1) at: vec2<f32>, @location(2) size: vec2<f32>, @location(3) color: vec4<f32>) -> VOut {
  var o: VOut;
  o.pos = frame.view_proj * vec4<f32>(pos, 0.0, 1.0);
  o.at = at; o.size = size; o.color = color;
  return o;
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  let r = i.size.y;
  let d = length(vec2<f32>(i.at.x, i.at.y - clamp(i.at.y, r, max(r, i.size.x - r)))) - r;
  let aa = max(fwidth(d), 0.001);
  let rim = 0.5 + 0.16 * r;
  let cover = 1.0 - smoothstep(-aa, 0.0, d);
  let core = 1.0 - smoothstep(-aa, 0.0, d + rim);
  let night = frame.env.y;
  let edge = mix(vec3<f32>(1.0, 0.97, 0.90), i.color.rgb * 0.6 + 0.35, night);
  let dark = mix(vec3<f32>(0.13, 0.09, 0.08), i.color.rgb * 0.16, 0.45);
  let c = mix(edge, dark, core);
  // under a train that shows, only its dark
  let a = mix(core * 0.8, cover, i.color.a);
  return vec4<f32>(c * a, a) * (1.0 - frame.tide.y);
}
