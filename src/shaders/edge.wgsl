//#include common
struct VOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) t: f32,
  @location(1) normal: vec2<f32>,
  @location(2) @interpolate(flat) mode: u32,
  @location(3) world: vec2<f32>,
};
// norm.xy points from the boundary in the direction this strip grows; norm.z = t.
// kind.x = fill kind, kind.y: 0 raised lip, 1 water's edge.
@vertex fn vs_main(@location(0) pos: vec2<i32>, @location(1) norm: vec4<f32>, @location(2) kind: vec4<u32>) -> VOut {
  var o: VOut;
  var w = tile_to_world(vec2<f32>(pos) / 8192.0);
  let n = vec2<f32>(norm.x, -norm.y) * 2.0;
  let z = smoothstep(11.0, 16.0, frame.params.x);
  let bevel = frame.fill_color[kind.x].w * mix(0.55, 1.5, z);
  let width = select(bevel, mix(6.0, 26.0, z), kind.y == 1u);
  // norm.w: 0..1 limit so narrow channels get proportionally narrow shallows
  w += n * norm.z * width * norm.w;
  o.pos = frame.view_proj * vec4<f32>(w, 0.0, 1.0);
  o.t = norm.z;
  o.world = w;
  o.normal = normalize(n + vec2<f32>(1e-5));
  o.mode = kind.y;
  return o;
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  let share = ground_share(i.world);
  if (share <= 0.0 || !world_in_part(i.world)) { discard; }
  if (i.mode == 1u) {
    // Water side: contact shade under the lip, pale shallows, one foam line.
    let shallow = (1.0 - i.t) * (1.0 - i.t) * 0.55;
    // Foam rides in and out with the swell.
    let ph = i.world.x * 0.021 - i.world.y * 0.017;
    let at = 0.46 + 0.16 * sin(frame.env.x * 0.9 + ph) + 0.05 * sin(frame.env.x * 1.7 - ph * 2.3);
    let foam = smoothstep(0.05, 0.0, abs(i.t - at) - 0.02) * 0.4 * (0.6 + 0.4 * cos(frame.env.x * 0.9 + ph));
    let shade = smoothstep(0.22, 0.0, i.t) * 0.38;
    var c = vec3<f32>(0.66, 0.92, 0.90) * shallow;
    var a = shallow;
    c = c * (1.0 - foam) + vec3<f32>(0.97, 1.0, 0.98) * foam;
    a = a + foam * (1.0 - a);
    c = c * (1.0 - shade) + vec3<f32>(0.10, 0.28, 0.36) * shade;
    a = a + shade * (1.0 - a);
    return vec4<f32>(c * mix(1.0, 0.42, frame.env.y), a) * share;
  }
  // Raised lip: rolls away from the boundary, so it catches or loses the sun.
  let roll = (1.0 - i.t);
  let lit = dot(-i.normal, normalize(frame.sun_dir.xy));
  let hi = max(lit, 0.0) * roll * 0.55;
  let lo = max(-lit, 0.0) * roll * 0.34;
  let rim = smoothstep(0.3, 0.0, i.t) * 0.12;
  let a = hi + lo + rim;
  let c = vec3<f32>(1.0, 0.98, 0.88) * hi + vec3<f32>(0.30, 0.22, 0.20) * (lo + rim);
  return vec4<f32>(c * mix(1.0, 0.45, frame.env.y), a) * share;
}
