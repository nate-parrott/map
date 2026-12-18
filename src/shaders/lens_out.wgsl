//#include lens
// The sharp picture where it is in focus, the blurred one elsewhere, in the stronger colours of small painted things.
@group(1) @binding(0) var src_tex: texture_2d<f32>;
@group(1) @binding(1) var src_smp: sampler;
@group(1) @binding(2) var depth_tex: texture_2d<f32>;
@group(1) @binding(3) var depth_smp: sampler;
@group(1) @binding(4) var blur_tex: texture_2d<f32>;
@group(1) @binding(5) var blur_smp: sampler;
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  let wide = abs(defocus(i.ray, textureSampleLevel(depth_tex, depth_smp, i.uv, 0.0).r)) * draw.origin.z;
  // two rings, to fill in between the points the blur was gathered from
  var soft = textureSampleLevel(blur_tex, blur_smp, i.uv, 0.0);
  let d = draw.origin.xy * max(0.6, wide * 0.17);
  for (var k = 0; k < 8; k++) {
    let a = f32(k) * 2.35619;
    soft += textureSampleLevel(blur_tex, blur_smp, i.uv + vec2<f32>(cos(a), sin(a)) * d * select(1.0, 0.55, (k & 1) == 1), 0.0);
  }
  soft = soft / 9.0;
  var c = mix(textureSampleLevel(src_tex, src_smp, i.uv, 0.0).rgb, soft.rgb, max(smoothstep(0.2, 1.6, wide), soft.a));
  let grey = dot(c, vec3<f32>(0.30, 0.59, 0.11));
  c = mix(vec3<f32>(grey), c, 1.0 + 0.24 * draw.origin.w);
  c = mix(c, c * c * (3.0 - 2.0 * c), 0.22 * draw.origin.w);
  return vec4<f32>(c, 1.0);
}
