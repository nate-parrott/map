//#include common
//#include model_vertex
//#include elevation
// What is gone, on today's map: pale and see-through. Drawn twice: first only its depth, so that one layer of it shows
// and not its insides, then its colour.
//   draw.misc.z: px above the ground from which it thins out (close in, tall ones would fill the screen); draw.misc.x: px it is blown up by, for the chalk line around it
struct VOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) world: vec3<f32>,
  @location(1) normal: vec3<f32>,
  @location(2) color: vec4<f32>,
  @location(3) uv: vec2<f32>,
  @location(4) @interpolate(flat) material: u32,
  @location(5) @interpolate(flat) state: vec2<f32>, // how much of it there is; pointed at or open
};
@vertex fn vs_main(v: VIn) -> VOut {
  var o: VOut;
  o.normal = model_normal(v);
  o.world = model_whole(v) + o.normal * draw.misc.x;
  let raised = o.world + vec3<f32>(0.0, 0.0, height_at(tile_to_world(v.ipos.xy)));
  o.pos = frame.view_proj * vec4<f32>(raised, 1.0);
  o.color = vec4<f32>(v.color.rgb, v.normal.w);
  o.material = u32(v.anchor.w * 127.0 + 0.5);
  o.uv = vec2<f32>(v.uv) / 256.0;
  o.state = vec2<f32>(v.itint.r, 1.0 - v.itint.a);
  return o;
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  let night = frame.env.y;
  let thin = i.state.x * (1.0 - 0.75 * smoothstep(0.55, 1.3, i.world.z / max(draw.misc.z, 1.0)));
  let chalk = mix(vec3<f32>(1.0, 1.0, 1.0), vec3<f32>(0.72, 0.84, 1.0), night);
  if (draw.misc.x > 0.0) { return vec4<f32>(chalk, 1.0) * (0.85 * thin); }
  let n = normalize(i.normal);
  let v = normalize(frame.eye.xyz - i.world);
  let rim = pow(1.0 - max(dot(n, v), 0.0), 2.2);
  let foot = exp(-max(i.world.z, 0.0) / 2.6);
  // its shape has to come from shade alone: more of it than on the real ones
  let sun = clamp(dot(n, frame.sun_dir.xyz) * 0.62 + 0.38, 0.0, 1.0);
  let lit = sun * mix(0.45, 1.0, i.color.a);
  let own = i.color.rgb / max(dot(i.color.rgb, vec3<f32>(0.30, 0.59, 0.11)), 0.05);
  var dark = vec3<f32>(0.33, 0.45, 0.68);
  var light = vec3<f32>(0.84, 0.92, 1.0);
  dark = mix(dark, vec3<f32>(0.10, 0.16, 0.36), night);
  light = mix(light, vec3<f32>(0.48, 0.62, 0.95), night);
  var c = mix(dark, light, lit) * mix(vec3<f32>(1.0), own, 0.12);
  // windows: a little darker than the wall
  if (i.material >= 1u && i.material <= 6u) {
    let q = abs(fract(i.uv) - vec2<f32>(0.5, 0.48));
    let px = max(max(fwidth(i.uv.x), fwidth(i.uv.y)), 1e-4);
    c *= 1.0 - 0.28 * smoothstep(px, -px, max(q.x - 0.25, q.y - 0.30)) * (1.0 - smoothstep(0.3, 0.7, px));
  }
  var a = 0.66 + 0.22 * rim;
  c = mix(c, chalk, 0.5 * rim);
  a = mix(a, min(1.0, a * 1.3 + 0.08), i.state.y);
  return vec4<f32>(c, 1.0) * (a * thin);
}
