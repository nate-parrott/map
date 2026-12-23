//#include common
@group(1) @binding(0) var atlas_tex: texture_2d<f32>;
@group(1) @binding(1) var atlas_smp: sampler;
struct VOut { @builtin(position) pos: vec4<f32>, @location(0) uv: vec2<f32>, @location(1) alpha: f32 };
// A label fading in or out carries how far it has to go in whole steps of 2 added to its u (see
// LabelLayer.layout): u itself is always 0..1, so plain uvs (the lettering on the ground, the iOS
// app) are drawn fully opaque as before.
@vertex fn vs_main(@location(0) pos: vec2<f32>, @location(1) uv: vec2<f32>) -> VOut {
  var o: VOut;
  o.pos = vec4<f32>(pos.x / frame.viewport.x * 2.0 - 1.0, 1.0 - pos.y / frame.viewport.y * 2.0, 0.0, 1.0);
  o.pos = vec4<f32>(o.pos.xy * min(1.0,frame.viewport.w) * vec2<f32>(1.0 + frame.rise.y, 1.0), frame.rise.z + o.pos.y * frame.rise.w, 1.0);
  let steps = floor(uv.x * 0.5);
  o.uv = vec2<f32>(uv.x - steps * 2.0, uv.y);
  o.alpha = (1.0 - steps / 255.0) * (1.0 - frame.tide.y);
  return o;
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  return textureSample(atlas_tex, atlas_smp, i.uv) * i.alpha;
}
