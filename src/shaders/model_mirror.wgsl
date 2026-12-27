//#include common
//#include model_vertex
// The city upside down under the water, for the water to show (see fill.wgsl). Small, blurred and
// rippled by the time anyone sees it, so its light is only a sketch of model.wgsl's.
struct VOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) color: vec3<f32>,
  @location(1) uv: vec2<f32>,
  @location(2) @interpolate(flat) wall: vec2<f32>,  // 1 where there are windows; seed
  @location(3) @interpolate(flat) opacity: f32,
};
@vertex fn vs_main(v: VIn) -> VOut {
  var o: VOut;
  var w = model_world(v);
  w.z = max(w.z, 0.0); // (some years' buildings are down in the ground)
  // taller than life: a building set back from the water still reaches it
  o.pos = frame.view_proj * vec4<f32>(w.xy, -w.z * mix(1.35, 2.0, frame.env.y), 1.0);
  // signs and pins are not part of the city
  if (v.iparams.x >= 254u || v.iparams.x == 252u) { o.pos = vec4<f32>(2.0, 2.0, 2.0, 1.0); }
  let n = model_normal(v);
  let material = u32(v.anchor.w * 127.0 + 0.5);
  let night = frame.env.y;
  let wrap = clamp((dot(n, frame.sun_dir.xyz) + 0.3) / 1.3, 0.0, 1.0);
  let sky = mix(frame.bounce_color.rgb, frame.sky_color.rgb, n.z * 0.5 + 0.5);
  let base = model_color(v);
  var c = base * (frame.sun_color.rgb * wrap * wrap + sky * v.normal.w);
  if (!is_leafy(v)) { c += base * frame.street.rgb * night * 0.35 * exp(-max(w.z, 0.0) / 30.0) * (1.0 - 0.7 * abs(n.z)); }
  if (material == 7u) { c += base * (night * 1.5 + 0.12); }
  o.color = c;
  var uv = vec2<f32>(v.uv) / 256.0;
  if (material == 1u || material == 5u) { uv *= vec2<f32>(f32(v.iparams.x), f32(v.iparams.z)); }
  if (material == 2u || material == 6u) { uv *= vec2<f32>(f32(v.iparams.y), f32(v.iparams.z)); }
  o.uv = uv;
  o.wall = vec2<f32>(select(0.0, 1.0, material >= 1u && material <= 6u), f32(v.iparams.w));
  o.opacity = mix(1.0, smoothstep(0.0, 0.85, grow_factor(v.ipos.w)), frame.rise.x);
  return o;
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  var c = i.color;
  if (i.wall.x > 0.5) {
    let q = abs(fract(i.uv) - 0.5);
    let px = max(fwidth(i.uv.x), fwidth(i.uv.y));
    let sharp = 1.0 - smoothstep(0.3, 0.8, px);
    let glass = mix(0.3, step(q.x, 0.3) * step(q.y, 0.33), sharp);
    let h = fract(sin(dot(floor(i.uv) + i.wall.y * 3.1, vec2<f32>(12.9898, 78.233))) * 43758.547);
    let on = mix(frame.lamp_a.w, step(1.0 - frame.lamp_a.w, h), sharp);
    c = mix(c, c * vec3<f32>(0.35, 0.45, 0.55), glass * 0.6);
    c += mix(frame.lamp_a.rgb, frame.lamp_b.rgb, 0.5) * glass * on * frame.lamp_b.w * frame.env.y;
  }
  c = c * (1.0 + c * 0.10) / (1.0 + c * 0.42);
  c = pow(max(c, vec3<f32>(0.0)), vec3<f32>(1.0 / 2.2));
  return vec4<f32>(c, 1.0) * i.opacity;
}
