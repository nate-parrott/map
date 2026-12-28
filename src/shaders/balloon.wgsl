//#include common
@group(1) @binding(0) var title_tex: texture_2d<f32>;
@group(1) @binding(1) var title_smp: sampler;
// One latex balloon, seen from its front: what shows of it is a single thin skin, coloured where it is thick or seen edge on, and lit through from behind.
struct VIn {
  @location(0) p: vec4<f32>,       // in balloon radii: right, up, front; w: 1 on the neck, the knot and the lip
  @location(1) n: vec4<f32>,
  @location(2) mid: vec4<f32>,     // world px of its widest place; w: px radius
  @location(3) up: vec4<f32>,      // its axis; w: opacity
  @location(4) front: vec4<f32>,   // the way its title faces; w: 0 its own red .. 1 the colour of what is marked
  @location(5) title: vec4<f32>,   // where in the texture: corner; which channel; how much of it shows
};
struct VOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) world: vec3<f32>,
  @location(1) normal: vec3<f32>,
  @location(2) p: vec4<f32>,
  @location(3) title: vec4<f32>,
  @location(4) state: vec2<f32>,
};
@vertex fn vs_main(v: VIn) -> VOut {
  var o: VOut;
  let right = cross(v.up.xyz, v.front.xyz);
  o.world = v.mid.xyz + (right * v.p.x + v.up.xyz * v.p.y + v.front.xyz * v.p.z) * v.mid.w;
  o.normal = right * v.n.x + v.up.xyz * v.n.y + v.front.xyz * v.n.z;
  o.pos = frame.view_proj * vec4<f32>(o.world, 1.0);
  o.p = v.p;
  o.title = v.title;
  o.state = vec2<f32>(v.up.w, v.front.w);
  return o;
}
// The cells of the texture: two across, four down, and a title in each channel. A cell is spread over this much of the balloon, radians each way from the middle.
const CELL: vec2<f32> = vec2<f32>(0.5, 0.25);
const SPREAD: vec2<f32> = vec2<f32>(1.12, 0.56);
const TITLE_AT: f32 = 0.10;
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  let n = normalize(i.normal);
  let v = normalize(frame.eye.xyz - i.world);
  let l = frame.sun_dir.xyz;
  let night = frame.env.y;
  // the viewer's own right and up
  let vx = normalize(vec3<f32>(-v.y, v.x, 0.0) + vec3<f32>(1e-5, 0.0, 0.0));
  let vy = cross(v, vx);
  let nv = clamp(dot(n, v), 0.0, 1.0);

  // printed on the skin: along its girth and up its side, so it swells in the middle and runs away round the edge
  // (and printed before it was blown up, which stretches the middle most)
  var at = vec2<f32>(atan2(i.p.x, max(i.p.z, 1e-4)), asin(clamp(i.p.y, -1.0, 1.0)) - TITLE_AT) / SPREAD;
  at *= 0.84 + 0.30 * dot(at, at);
  let cell = i.title.xy + (vec2<f32>(at.x, -at.y) * 0.5 + 0.5) * CELL;
  let sheet = textureSampleBias(title_tex, title_smp, clamp(cell, i.title.xy + 0.002, i.title.xy + CELL - 0.002), -0.6);
  let channel = floor(i.title.z + 0.5);
  let ink = select(select(select(sheet.a, sheet.b, channel < 2.5), sheet.g, channel < 1.5), sheet.r, channel < 0.5);
  let title = ink * i.title.w * step(max(abs(at.x), abs(at.y)), 1.0) * step(0.0, i.p.z);

  let neck = clamp(i.p.w, 0.0, 1.0);
  let red = mix(vec3<f32>(0.77, 0.052, 0.035), vec3<f32>(1.0, 0.42, 0.03), i.state.y);
  // deeper where more of the skin lies in the way
  let thick = pow(1.0 - nv, 1.7);
  var base = red * mix(vec3<f32>(1.0), vec3<f32>(0.50, 0.26, 0.34), max(min(thick * 1.25, 1.0), neck * 0.75));
  base = mix(base, vec3<f32>(1.0, 0.92, 0.76), title);
  let nl = dot(n, l);
  let key = pow(clamp((nl + 0.35) / 1.35, 0.0, 1.0), 1.7) * 1.12;
  // the sun comes through from the far side and lights the skin up from within
  let through = pow(clamp(dot(-n, l) * 0.5 + 0.62, 0.0, 1.0), 2.0) * (1.0 - 0.6 * neck);
  let sky = mix(frame.bounce_color.rgb, frame.sky_color.rgb, n.z * 0.5 + 0.5);
  // (its lower half is in its own shade)
  let under = mix(0.62, 1.0, smoothstep(-0.9, 0.5, dot(n, vy)));
  var c = base * (frame.sun_color.rgb * (key + through * 0.30 * vec3<f32>(1.0, 0.55, 0.4)) + sky * under);
  c += base * (frame.signs.x * mix(0.75, 2.2, title) + frame.street.rgb * 1.2 * smoothstep(0.7, -0.9, n.z)) * night;
  // the skin's own shine: a tall soft window toward the sun, and its small echo across
  let h = normalize(l + v);
  var lean = vec2<f32>(dot(h, vx), dot(h, vy));
  lean = lean * min(1.0, 0.50 / max(length(lean), 1e-3));
  if (length(lean) < 0.30) { lean = vec2<f32>(-0.34, 0.36); }
  let s = vec2<f32>(dot(n, vx), dot(n, vy));
  let q = s - lean;
  let along = normalize(lean + vec2<f32>(1e-4, 0.0));
  let w = vec2<f32>(dot(q, along), dot(q, vec2<f32>(-along.y, along.x)) );
  // (it bends with the balloon)
  let e = abs(vec2<f32>(w.x + w.y * w.y * 0.9, w.y)) - vec2<f32>(0.035, 0.15);
  let far = length(max(e, vec2<f32>(0.0))) + min(max(e.x, e.y), 0.0);
  let bright = max(dot(frame.sun_color.rgb, vec3<f32>(0.3, 0.6, 0.1)), 0.0) * 0.5 + 0.10;
  c += vec3<f32>(1.0, 0.93, 0.86) * bright * (1.0 - neck) * (1.0 - 0.6 * title) * (0.95 * smoothstep(0.06, -0.01, far) + 0.16 * exp(-dot(q, q) * 9.0));
  let r = s + lean * 1.45;
  c += vec3<f32>(1.0, 0.80, 0.70) * bright * (1.0 - neck) * 0.30 * exp(-dot(r, r) * 60.0);
  c += frame.sky_color.rgb * pow(1.0 - nv, 4.0) * 0.20;

  c = c * (1.0 + c * 0.10) / (1.0 + c * 0.42);
  c = pow(max(c, vec3<f32>(0.0)), vec3<f32>(1.0 / 2.2)) * 1.06;
  c = max(mix(vec3<f32>(dot(c, vec3<f32>(0.30, 0.59, 0.11))), c, frame.near.w), vec3<f32>(0.0));
  let grey = dot(c, vec3<f32>(0.30, 0.59, 0.11));
  c = mix(c, vec3<f32>(grey) * mix(vec3<f32>(0.92, 0.93, 0.98), vec3<f32>(0.75, 0.8, 0.95), night), frame.sky.w * 0.55);
  // (the lettering is thick paint: it keeps its cream in the shade, and nothing shows through it)
  c = mix(c, vec3<f32>(1.0, 0.945, 0.835) * mix(1.0, 0.93, night), title * 0.72);
  let solid = max(max(mix(mix(0.88, 0.92, night), 0.99, min(thick * 1.3, 1.0)), neck), title) * i.state.x;
  return vec4<f32>(min(c, vec3<f32>(1.0)), 1.0) * solid;
}
