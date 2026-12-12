//#include common
@group(1) @binding(0) var src_tex: texture_2d<f32>;
@group(1) @binding(1) var src_smp: sampler;
struct VOut { @builtin(position) pos: vec4<f32>, @location(0) uv: vec2<f32> };
@vertex fn vs_main(@builtin(vertex_index) id: u32) -> VOut {
  var o: VOut;
  let c = vec2<f32>(f32((id << 1u) & 2u), f32(id & 2u));
  o.pos = vec4<f32>(c * 2.0 - 1.0, 0.0, 1.0);
  // misc.w = 1 on backends whose texture origin is top-left
  o.uv = vec2<f32>(c.x, mix(c.y, 1.0 - c.y, draw.misc.w));
  return o;
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  let d = draw.misc.xy;
  var s = textureSampleLevel(src_tex, src_smp, i.uv, 0.0) * 0.1964825;
  s += (textureSampleLevel(src_tex, src_smp, i.uv + d * 1.411765, 0.0) + textureSampleLevel(src_tex, src_smp, i.uv - d * 1.411765, 0.0)) * 0.2969069;
  s += (textureSampleLevel(src_tex, src_smp, i.uv + d * 3.294118, 0.0) + textureSampleLevel(src_tex, src_smp, i.uv - d * 3.294118, 0.0)) * 0.0944703;
  s += (textureSampleLevel(src_tex, src_smp, i.uv + d * 5.176471, 0.0) + textureSampleLevel(src_tex, src_smp, i.uv - d * 5.176471, 0.0)) * 0.0103814;
  return s;
}
