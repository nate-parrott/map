//#include common
//#include lighting
struct VOut { @builtin(position) pos: vec4<f32>, @location(0) world: vec2<f32> };
// One multiply quad over the finished ground plane: every shadow / AO / grain
// lookup happens once per pixel instead of once per ground layer.
@vertex fn vs_main(@builtin(vertex_index) id: u32) -> VOut {
  var o: VOut;
  let c = vec2<f32>(f32((0x2cu >> id) & 1u), f32((0x32u >> id) & 1u));
  let w = mix(frame.ground_rect.xy, frame.ground_rect.zw, c);
  o.pos = frame.view_proj * vec4<f32>(w, 0.0, 1.0);
  o.world = w;
  return o;
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  let share = ground_share(i.world);
  if (share <= 0.0) { discard; }
  let s = mix(shadow_wide(vec3<f32>(i.world, 0.0)), 0.6, frame.signs.w) * cloud_shade(i.world);
  let oc = occlusion(i.world);
  let ao = 1.0 - 0.50 * smoothstep(0.5, 26.0, oc.a);
  let tint = oc.rgb / max(oc.a / frame.params.y * 3.0 + 0.12, 0.12);
  var m = mix(vec3<f32>(0.74, 0.70, 0.80), vec3<f32>(1.0), s);
  m *= mix(vec3<f32>(0.62, 0.50, 0.50), vec3<f32>(1.0), ao);
  // Colour bleeding from whatever stands nearby.
  m *= mix(vec3<f32>(1.0), vec3<f32>(0.82) + tint * 0.36, smoothstep(0.0, 14.0, oc.a) * 0.5);
  // After dark the only light on the ground is what spills from buildings.
  let spill = smoothstep(0.3, 9.0, oc.a);
  m = mix(m, mix(frame.far.rgb, frame.near.rgb, spill) * mix(1.0, s, frame.signs.z), frame.env.y);
  m *= 1.0 - frame.env.z * 0.14;
  let g = grain(i.world * 2.0);
  m *= 0.985 + g.g * 0.03 + dot(g.ba - 0.5, frame.sun_dir.xy) * 0.10;
  return vec4<f32>(mix(vec3<f32>(1.0), m, share), 1.0);
}
