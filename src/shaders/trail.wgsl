//#include common
// A tour's way over the ground: pebbles at even distances, coloured as far as one has come.
struct VOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) across: f32,         // px from the middle
  @location(1) along: f32,          // in pebbles
  @location(2) world: vec2<f32>,
};
// Same layout as route.wgsl. draw.size: radius px, px between pebbles, pebbles to the world unit, 0..1 how far on to twice as many; misc.x: coloured up to here.
@vertex fn vs_main(@location(0) pos: vec2<f32>, @location(1) slot: vec2<f32>, @location(2) ext: vec2<f32>, @location(3) misc: vec3<f32>, @location(4) color: vec4<f32>) -> VOut {
  var o: VOut;
  let hw = draw.size.x + 3.0;
  let w = tile_to_world(pos) + vec2<f32>(ext.x, -ext.y) * hw;
  o.pos = frame.view_proj * vec4<f32>(w, 0.0, 1.0);
  o.across = misc.x * hw;
  o.along = misc.y * draw.size.z;
  o.world = w;
  return o;
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  let gap = draw.size.y;
  let whole = round(i.along);
  let between = floor(i.along) + 0.5;
  let young = draw.size.x * smoothstep(0.45, 0.95, draw.size.w);
  let d0 = length(vec2<f32>((i.along - whole) * gap, i.across));
  let d1 = length(vec2<f32>((i.along - between) * gap, i.across));
  let second = d1 - young < d0 - draw.size.x;
  let d = select(d0, d1, second);
  let r = select(draw.size.x, young, second);
  let at = select(whole, between, second);
  let aa = 0.55;
  let rim = r + 1.7 * min(1.0, r);
  let alpha = (1.0 - smoothstep(rim - aa, rim + aa, d)) * step(0.3, r) * ground_share(i.world);
  let come = step(at, draw.misc.x * draw.size.z + 0.01);
  let face = mix(vec3<f32>(1.0, 0.965, 0.87), vec3<f32>(0.83, 0.30, 0.22), come);
  let edge = mix(vec3<f32>(0.36, 0.24, 0.18), vec3<f32>(0.40, 0.12, 0.09), come);
  // a little higher in the middle, lit from above
  let c = mix(edge, face * (0.9 + 0.14 * sqrt(max(0.0, 1.0 - min(1.0, d * d / max(r * r, 0.01))))), 1.0 - smoothstep(r - aa, r + aa, d));
  return vec4<f32>(c * alpha, alpha);
}
