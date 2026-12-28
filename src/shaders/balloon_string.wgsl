//#include common
// A balloon's string, as wide on the screen near and far, and the soft shadow where it is tied down.
struct VOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) at: vec2<f32>,      // across it, px from its middle; or -1..1 each way on the shadow
  @location(1) half_width: f32,    // px; below 0 on the shadow
  @location(2) color: vec4<f32>,
};
@vertex fn vs_main(@location(0) pos: vec2<f32>, @location(1) at: vec2<f32>, @location(2) half_width: f32, @location(3) color: vec4<f32>) -> VOut {
  var o: VOut;
  o.pos = vec4<f32>(pos.x / frame.viewport.x * 2.0 - 1.0, 1.0 - pos.y / frame.viewport.y * 2.0, 0.0, 1.0);
  o.at = at;
  o.half_width = half_width;
  o.color = color;
  return o;
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  let soft = 0.5 / frame.params.z;
  let line = clamp((i.half_width + soft - abs(i.at.x)) / (2.0 * soft), 0.0, 1.0);
  let shade = pow(clamp(1.0 - dot(i.at, i.at), 0.0, 1.0), 1.5);
  // (round, not a flat stripe: lighter along its middle)
  let round = mix(0.80, 1.12, clamp(1.0 - abs(i.at.x) / max(i.half_width + soft, 1e-3), 0.0, 1.0));
  // (and a thin dark edge, or it would be lost on pale streets)
  let edge = 0.42 * clamp((i.half_width + 0.7 + soft - abs(i.at.x)) / (2.0 * soft), 0.0, 1.0);
  let on = select(shade, edge + line * (1.0 - edge), i.half_width > 0.0);
  let c = i.color.rgb * select(1.0, round, i.half_width > 0.0) * mix(1.0, 0.78, frame.env.y);
  if (i.half_width > 0.0) { return vec4<f32>(mix(vec3<f32>(0.30, 0.14, 0.12), min(c, vec3<f32>(1.0)), line / max(on, 1e-3)), 1.0) * on * i.color.a; }
  return vec4<f32>(c, 1.0) * on * i.color.a;
}
