//#include common
@group(1) @binding(0) var title_tex: texture_2d<f32>;
@group(1) @binding(1) var title_smp: sampler;
// A tour's flag: a clay pole in a lump of clay, and a thick cloth in the wind with the tour's name on it. All lengths are in the flag's own units.
struct VIn {
  @location(0) p: vec4<f32>,       // right, up, front; w: which part: 0 shade on the ground, 1 foot, 2 pole, 3 knob, 4 the cloth's far side, 5 its near side. On the cloth x is 0..1 of its length
  @location(1) n: vec4<f32>,
  @location(2) foot: vec4<f32>,    // world px; w: px per unit
  @location(3) up: vec4<f32>,      // along the pole; w: opacity
  @location(4) front: vec4<f32>,   // the way its cloth faces; w: 0 its own colour .. 1 the colour of what is marked
  @location(5) title: vec4<f32>,   // where in the texture: row; channel; how much of the row its title fills; the title's length
  @location(6) cloth: vec4<f32>,   // its length; how far it is out, 0..1; where it is in its wave; how far up its middle is
};
struct VOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) world: vec3<f32>,
  @location(1) normal: vec3<f32>,
  @location(2) at: vec3<f32>,      // on the cloth: from the pole, up from its middle; w: part
  @location(3) title: vec4<f32>,
  @location(4) state: vec3<f32>,   // opacity, mark, the cloth's length
  @location(5) across: vec3<f32>,  // the cloth's own right, and up
  @location(6) along: vec3<f32>,
};
const HALF: f32 = 2.15;            // the cloth, from its middle to its edge
const NOTCH: f32 = 1.05;           // how deep the cut in its end is
@vertex fn vs_main(v: VIn) -> VOut {
  var o: VOut;
  let up = v.up.xyz;
  let front = v.front.xyz;
  let right = cross(up, front);
  var q = v.p.xyz;
  var n = v.n.xyz;
  var across = right;
  var along = up;
  o.at = vec3<f32>(v.p.xy, v.p.w);
  if (v.p.w > 3.5) {
    let long = v.cloth.x * v.cloth.y;
    let s = v.p.x * long;
    // held at the pole, freer toward its end; the crests travel outward
    let free = smoothstep(0.0, 0.55, v.p.x) * (0.75 + 0.35 * clamp(frame.sky.z, 0.0, 1.0));
    let wave = s * 0.86 - frame.env.x * 2.3 + v.cloth.z;
    let slope = 0.46 * free * cos(wave);
    q = vec3<f32>(s, v.cloth.w + v.p.y * HALF + free * 0.20 * sin(wave + 0.5) - 0.22 * v.p.x * v.p.x, free * 0.54 * sin(wave));
    n = normalize(vec3<f32>(-slope, 0.0, 1.0));
    across = normalize(right + front * slope);
    if (v.p.w < 4.5) { q += vec3<f32>(0.02, -0.30, -0.25); }
    o.at = vec3<f32>(v.p.x * v.cloth.x, v.p.y * HALF, v.p.w);
  }
  if (v.p.w < 0.5) { o.world = v.foot.xyz + vec3<f32>(q.xy, 0.0) * 2.3 * v.foot.w; } else { o.world = v.foot.xyz + (right * q.x + up * q.y + front * q.z) * v.foot.w; }
  o.normal = right * n.x + up * n.y + front * n.z;
  o.pos = frame.view_proj * vec4<f32>(o.world, 1.0);
  o.title = v.title;
  o.state = vec3<f32>(v.up.w, v.front.w, v.cloth.x);
  o.across = across;
  o.along = along;
  return o;
}
// How far a point of the cloth is outside its edge.
fn edge_at(p: vec2<f32>, long: f32) -> f32 {
  let r = 0.42;
  let b = abs(p - vec2<f32>(long * 0.5, 0.0)) - vec2<f32>(long * 0.5, HALF) + r;
  let box = length(max(b, vec2<f32>(0.0))) + min(max(b.x, b.y), 0.0) - r;
  let cut = (p.x - long + NOTCH * (1.0 - sqrt(p.y * p.y + 0.05) / HALF)) * 0.90;
  let k = clamp(0.5 + 0.5 * (box - cut) / 0.35, 0.0, 1.0);
  return mix(cut, box, k) + 0.35 * k * (1.0 - k);
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  let part = i.at.z;
  let long = i.state.z;
  let p = i.at.xy;
  let d = edge_at(p, long);
  let soft = max(fwidth(d), 1e-4);
  let em = vec2<f32>((p.x - 0.85) / max(i.title.w, 1e-3), -p.y / (2.0 * HALF) + 0.5);
  let cell = vec2<f32>(em.x * i.title.z, i.title.x + clamp(em.y, 0.01, 0.99) * 0.25);
  let sheet = textureSampleBias(title_tex, title_smp, cell, -0.6);
  if (part < 0.5) {
    let shade = pow(clamp(1.0 - dot(p, p), 0.0, 1.0), 1.4) * 0.50 * i.state.x;
    return vec4<f32>(vec3<f32>(0.10, 0.07, 0.09) * shade, shade);
  }
  let cloth = part > 3.5;
  let near = part > 4.5;
  let v = normalize(frame.eye.xyz - i.world);
  let l = frame.sun_dir.xyz;
  let night = frame.env.y;
  var n = normalize(i.normal);
  var cover = 1.0;
  var ink = 0.0;
  var base = vec3<f32>(0.86, 0.70, 0.48);
  if (part < 1.5) { base = vec3<f32>(0.60, 0.36, 0.20); }
  if (part > 2.5) { base = vec3<f32>(0.92, 0.56, 0.12); }
  if (cloth) {
    cover = clamp(0.5 - d / soft, 0.0, 1.0);
    // its edge is rounded off, as clay is
    let e = 0.04;
    let g = vec2<f32>(edge_at(p + vec2<f32>(e, 0.0), long) - d, edge_at(p + vec2<f32>(0.0, e), long) - d) / e;
    let turn = smoothstep(-0.50, 0.0, d);
    n = normalize(n + (i.across * g.x + i.along * g.y) * turn * 1.1);
    // and a thumb has been over it
    n = normalize(n + i.across * 0.05 * sin(p.x * 2.1 + 1.7 * sin(p.y * 1.3)) + i.along * 0.05 * sin(p.y * 2.6 + 1.3 * sin(p.x * 1.1)));
    base = mix(vec3<f32>(0.016, 0.215, 0.235), vec3<f32>(1.0, 0.42, 0.03), smoothstep(0.5, 1.0, i.state.y)) * (1.0 + 2.6 * i.state.y * step(i.state.y, 0.5));
    if (near) {
      let channel = floor(i.title.y + 0.5);
      ink = select(select(select(sheet.a, sheet.b, channel < 2.5), sheet.g, channel < 1.5), sheet.r, channel < 0.5) * step(0.0, em.x) * step(em.x, 1.0);
      base = mix(base, vec3<f32>(1.0, 0.92, 0.76), ink);
    } else { base = base * 0.42; }
  }
  let key = pow(clamp((dot(n, l) + 0.35) / 1.35, 0.0, 1.0), 1.3) * 1.05;
  let sky = mix(frame.bounce_color.rgb, frame.sky_color.rgb, n.z * 0.5 + 0.5);
  var c = base * (frame.sun_color.rgb * key + sky);
  c += base * (frame.signs.x * mix(0.75, 2.2, ink) + frame.street.rgb * 1.2 * smoothstep(0.7, -0.9, n.z)) * night;
  // a broad dull shine, no more
  let h = normalize(l + v);
  c += frame.sun_color.rgb * 0.045 * pow(max(dot(n, h), 0.0), 9.0) * (1.0 - ink);
  c = c * (1.0 + c * 0.10) / (1.0 + c * 0.42);
  c = pow(max(c, vec3<f32>(0.0)), vec3<f32>(1.0 / 2.2)) * 1.06;
  c = max(mix(vec3<f32>(dot(c, vec3<f32>(0.30, 0.59, 0.11))), c, frame.near.w), vec3<f32>(0.0));
  let grey = dot(c, vec3<f32>(0.30, 0.59, 0.11));
  c = mix(c, vec3<f32>(grey) * mix(vec3<f32>(0.92, 0.93, 0.98), vec3<f32>(0.75, 0.8, 0.95), night), frame.sky.w * 0.55);
  // (the lettering keeps its cream in the shade)
  c = mix(c, vec3<f32>(1.0, 0.945, 0.835) * mix(1.0, 0.93, night), ink * 0.72);
  return vec4<f32>(min(c, vec3<f32>(1.0)), 1.0) * cover * i.state.x;
}
