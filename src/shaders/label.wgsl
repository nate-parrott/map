//#include common
@group(1) @binding(0) var atlas_tex: texture_2d<f32>;
@group(1) @binding(1) var atlas_smp: sampler;
struct VOut { @builtin(position) pos: vec4<f32>, @location(0) uv: vec2<f32> };
@vertex fn vs_main(@location(0) pos: vec2<f32>, @location(1) uv: vec2<f32>) -> VOut {
  var o: VOut;
  o.pos = vec4<f32>(pos.x / frame.viewport.x * 2.0 - 1.0, 1.0 - pos.y / frame.viewport.y * 2.0, 0.0, 1.0);
  o.pos = vec4<f32>(o.pos.xy * min(1.0,frame.viewport.w) * vec2<f32>(1.0 + frame.rise.y, 1.0), frame.rise.z + o.pos.y * frame.rise.w, 1.0);
  o.uv = uv;
  return o;
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  return textureSample(atlas_tex, atlas_smp, i.uv);
}
