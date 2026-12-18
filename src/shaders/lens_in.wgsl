//#include lens
// The picture made smaller, with how blurred each part is to be in the alpha.
@group(1) @binding(0) var src_tex: texture_2d<f32>;
@group(1) @binding(1) var src_smp: sampler;
@group(1) @binding(2) var depth_tex: texture_2d<f32>;
@group(1) @binding(3) var depth_smp: sampler;
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  let d = draw.origin.xy * 0.25;
  let c = textureSampleLevel(src_tex, src_smp, i.uv + d, 0.0).rgb + textureSampleLevel(src_tex, src_smp, i.uv - d, 0.0).rgb
        + textureSampleLevel(src_tex, src_smp, i.uv + vec2<f32>(d.x, -d.y), 0.0).rgb + textureSampleLevel(src_tex, src_smp, i.uv + vec2<f32>(-d.x, d.y), 0.0).rgb;
  return vec4<f32>(c * 0.25, 0.5 + 0.5 * defocus(i.ray, textureSampleLevel(depth_tex, depth_smp, i.uv, 0.0).r));
}
