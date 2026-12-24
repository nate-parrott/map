//#include common
// A past year's railways, drawn on the ground: a quiet coil for the subway, one with ties for an el, a thin one for the railroads, and their stations.
struct VOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) uv: vec2<f32>,       // across the line, ±1 at its edge; a station: both ways
  @location(1) along: f32,          // in ties
  @location(2) @interpolate(flat) kind: f32,
  @location(3) color: vec3<f32>,
  @location(4) world: vec2<f32>,
  @location(5) @interpolate(flat) half_width: f32,
};
// Same layout as route.wgsl. misc: which side, world units down the line, kind (0 subway, 1 el, 2 railroad, 3 horsecar line, 4 station).
@vertex fn vs_main(@location(0) pos: vec2<f32>, @location(1) slot: vec2<f32>, @location(2) ext: vec2<f32>, @location(3) misc: vec3<f32>, @location(4) color: vec4<f32>) -> VOut {
  var o: VOut;
  let stop = misc.z > 3.5;
  let zoom = frame.params.x;
  var hw = draw.size.x * select(0.5, 0.42, misc.z > 1.5);
  // close in it is a bed for two tracks, as wide as the trains that pass on it
  let horse = misc.z > 2.5 && !stop;
  if (horse) { hw = draw.size.x * 0.34 * smoothstep(13.4, 14.2, zoom); }
  if (misc.z > 0.5 && !horse && !stop) { hw = mix(hw, max(hw, 2.2 * draw.size.y), smoothstep(14.2, 15.4, zoom)); }
  if (stop) { hw = draw.size.x * 0.78 * smoothstep(12.2, 13.4, zoom); }
  let over = (hw + 0.75) / max(hw, 0.01);
  var w = tile_to_world(pos) + vec2<f32>(ext.x, -ext.y) * (hw + 0.75) * select(1.0, 0.0, hw < 0.05);
  w += vec2<f32>(slot.x, -slot.y) * draw.size.x;
  o.pos = frame.view_proj * vec4<f32>(w, 0.0, 1.0);
  o.uv = select(vec2<f32>(misc.x, 0.0), ext, stop) * over;
  // ties keep their places on the map: twice as many each time there is room
  o.along = misc.y * exp2(floor(log2(draw.origin.z / 7.0)));
  o.kind = misc.z;
  o.color = color.rgb;
  o.world = w;
  o.half_width = hw;
  return o;
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  let d = length(i.uv);
  let aa = 1.0 / max(i.half_width, 0.5);
  let zoom = frame.params.x;
  let share = ground_share(i.world);
  let t = abs(fract(i.along) - 0.5) * 2.0;           // 1 on a tie, 0 halfway to the next
  let grown = fract(log2(draw.origin.z / 7.0));
  let nz = sqrt(max(0.0, 1.0 - min(d * d, 1.0)));
  let cream = vec3<f32>(0.97, 0.93, 0.84);
  if (i.kind > 3.5) {
    let a = 1.0 - smoothstep(1.0 - aa, 1.0 + aa * 0.5, d);
    let c = mix(cream, i.color * 0.75, smoothstep(0.62 - aa, 0.62 + aa, d));
    return vec4<f32>(c * a, a) * share;
  }
  // close in the streets are the story, and the line only shows its way
  let alpha = (1.0 - smoothstep(1.0 - aa, 1.0 + aa * 0.5, d)) * mix(0.92, 0.6, smoothstep(16.2, 17.6, zoom));
  var c = i.color * (0.78 + 0.3 * nz);
  if (i.kind > 0.5 && i.kind < 2.5) {
    let tie = max(smoothstep(0.62, 0.8, t), smoothstep(0.38, 0.2, t) * grown);
    let much = smoothstep(12.6, 13.8, zoom);
    let two = smoothstep(14.8, 15.8, zoom);
    // where the ties of each track lie, and its rails, across the bed
    let across = abs(abs(d) - 0.51);
    let bed = mix(1.0, smoothstep(0.36 + aa, 0.36, across), two);
    let rail = smoothstep(0.05 + aa, 0.05, abs(across - 0.2)) * two * smoothstep(3.0, 7.0, i.half_width);
    c = mix(c, select(c * 0.62, cream, i.kind > 1.5), bed * tie * much * select(0.75, 0.8, i.kind > 1.5) * select(1.0, mix(smoothstep(0.95, 0.6, d), 1.0, two), i.kind > 1.5));
    c = mix(c, vec3<f32>(0.25, 0.22, 0.21), rail * 0.8);
  }
  return vec4<f32>(c * alpha, alpha) * share;
}
