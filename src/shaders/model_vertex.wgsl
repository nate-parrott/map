struct VIn {
  @location(0) anchor: vec4<f32>,   // xyz in units of the footprint, w = material
  @location(1) offset: vec4<i32>,   // xyz detail metres ×256, w: legs, see Clay.leg
  @location(2) normal: vec4<f32>,   // w = baked ambient occlusion
  @location(3) color: vec4<f32>,    // a = how strongly the instance tint applies
  @location(4) uv: vec2<i32>,       // ×256
  @location(5) ipos: vec4<f32>,     // tile-space xy, rotation, birth zoom
  @location(6) idims: vec4<f32>,    // footprint w, d, height (m), detail scale
  @location(7) itint: vec4<f32>,    // a < 1: pulled toward the tint and lit up (marked, selected)
  @location(8) iparams: vec4<u32>,  // window cols (x faces; 252 and up: see model.wgsl), cols (y faces), rows, seed
  @location(9) iextra: vec2<f32>,   // px lifted off the ground; animation kind + phase (5, 6: no animation, phase = see `snug`; 7: legs)
};
const BUILDING_BASE: f32 = 10.0;
fn grow_factor(birth: f32) -> f32 {
  // things placed afresh each frame say themselves how far they have risen
  if (birth <= 0.0) { return -birth; }
  if (frame.rise.x == 0.0) { // misc: zoom reached, zooms it takes
    let t = clamp((draw.misc.x - birth) / draw.misc.y, 0.0, 1.0);
    // out fast, so nothing lingers as a doll's house; a touch of overshoot as it lands
    let u = 1.0 - t;
    return 1.0 - u * u * u + 0.22 * t * u * u;
  }
  // misc: lowest and highest zoom of late
  if (birth < draw.misc.x) { return 1.0; }
  if (birth >= draw.misc.y) { return 0.0; }
  var count = vec4<f32>(0.0);
  for (var i = 0; i < 4; i++) {
    count += select(vec4<f32>(0.0), vec4<f32>(1.0), frame.zoom_history[i] > vec4<f32>(birth));
  }
  return smoothstep(0.0, 1.0, dot(count, vec4<f32>(0.0625)));
}
// While one year gives way to another: how a thing stands as the front goes by. x: how much of it is up out of the
// ground, y: how stretched (clay gives a little as it starts and stops). What is placed afresh each frame has had this done.
fn standing(v: VIn) -> vec2<f32> {
  if (frame.tide.x == 0.0 || v.ipos.w <= 0.0) { return vec2<f32>(1.0); }
  // each in its own time
  let late = fract(f32(v.iparams.w) * 0.618034 + v.ipos.z * 3.7);
  let t = since_front(tile_to_world(v.ipos.xy));
  if (frame.tide.x == 1.0) {
    let u = clamp((t + 1.35 - 0.7 * late) / 0.85, 0.0, 1.0);
    return vec2<f32>(1.0 - u * u, 1.0 - 0.10 * sin(u * 3.14159));
  }
  let u = clamp((t + 0.3 - 0.75 * late) / 1.25, 0.0, 1.0);
  let w = 1.0 - u;
  return vec2<f32>(1.0 - w * w * w, 1.0 + 0.26 * sin(u * 9.42478) * w);
}
// snug: big buildings without room for their whole size yet
fn snug_fit(v: VIn) -> f32 {
  let late = floor(v.iextra.y) == 5.0;
  return select(1.0, mix(fract(v.iextra.y), 1.0, smoothstep(select(14.0, 17.0, late), select(15.6, 18.0, late), frame.params.x)), late || floor(v.iextra.y) == 6.0);
}
// From the middle of the footprint to its edges and up to its top, px.
fn model_dims(v: VIn) -> vec3<f32> {
  let safe = max(v.idims.xyz, vec3<f32>(0.001));
  return snug_fit(v) * BUILDING_BASE * pow(safe / BUILDING_BASE, vec3<f32>(draw.size.z)) * draw.size.y
       * vec3<f32>(0.5, 0.5, draw.size.w) * step(vec3<f32>(0.002), v.idims.xyz);
}
fn model_whole(v: VIn) -> vec3<f32> {
  let up = standing(v);
  let g = grow_factor(v.ipos.w);
  if (!in_part(v.ipos.xy) || up.x <= 0.0 || g <= 0.0) { return vec3<f32>(0.0); }
  let dims = model_dims(v);
  // (a building without room for its whole size is smaller all through, water tank and front steps too)
  let detail = vec3<f32>(v.offset.xyz) / 256.0 * draw.size.x * v.idims.w * snug_fit(v);
  // Buildings hang off the middle of their street front, so it never moves however they are scaled.
  var p = (v.anchor.xyz * dims + detail + vec3<f32>(0.0, dims.y, 0.0)) * vec3<f32>(vec2<f32>(mix(g, 0.76 + 0.24 * g, frame.rise.x)), g);
  // (trees and the like have no height to go down by: they shrink)
  p *= select(vec3<f32>(up.x), vec3<f32>(vec2<f32>(1.5 - 0.5 * up.y), up.y), v.idims.z > 0.0);
  let kind = floor(v.iextra.y);
  let t = frame.env.x;
  let ph = fract(v.iextra.y) * 6.2832;
  if (kind == 2.0) { // boat: roll, pitch, bob
    let r = sin(t * 1.3 + ph) * 0.09; let q = sin(t * 0.9 + ph * 1.7) * 0.05;
    p = vec3<f32>(p.x, p.y - p.z * r, p.z + p.y * r + p.x * q + sin(t * 1.1 + ph) * 0.35 * v.idims.w);
  } else if (kind == 3.0) { // bird: wings
    p.z += abs(p.y) * (sin(t * 9.0 + ph) * 0.55 + 0.15);
  } else if (kind == 4.0) { // breathing halo
    let k = 1.0 + 0.05 * sin(t * 3.0);
    p = vec3<f32>(p.xy * k, p.z);
  } else if (kind == 7.0) { // horses: the phase is how far into a stride they are, so standing still they stand
    let d = f32(v.offset.w) / 256.0; let s = sin(ph) * 0.62 * d;
    p += vec3<f32>(s, 0.0, abs(s) * 0.22) * draw.size.x * v.idims.w * step(0.01, abs(d));
  }
  p.z += v.iextra.x;
  let c = cos(v.ipos.z); let s = sin(v.ipos.z);
  var xy = tile_to_world(v.ipos.xy) + vec2<f32>(p.x * c - p.y * s, p.x * s + p.y * c);
  if (kind == 1.0) { // tree: sway
    xy += vec2<f32>(sin(t * 1.4 + ph), cos(t * 1.1 + ph * 1.3)) * p.z * 0.035 * frame.sky.z;
  }
  return vec3<f32>(xy, p.z);
}
// Close in, tall buildings end at a cut so they don't stand between you and the street. Each ends
// at its own height, to keep the skyline uneven.
fn cut_height(v: VIn) -> f32 {
  if (frame.viewport.z <= 0.0 || v.idims.z <= 0.0) { return 1.0e6; }
  return frame.viewport.z * (0.82 + 0.36 * fract(f32(v.iparams.w) * 0.381966));
}
// px a building is down in the ground (see standing)
fn sunk(v: VIn) -> f32 {
  if (frame.tide.x == 0.0 || v.idims.z <= 0.0) { return 0.0; }
  let tall = snug_fit(v) * BUILDING_BASE * pow(v.idims.z / BUILDING_BASE, draw.size.z) * draw.size.y * draw.size.w + 4.0 * draw.size.x * v.idims.w * snug_fit(v);
  return (1.0 - standing(v).x) * min(tall, cut_height(v));
}
fn model_world(v: VIn) -> vec3<f32> {
  let p = model_whole(v);
  return vec3<f32>(p.xy, min(p.z, cut_height(v)) - sunk(v));
}
fn model_normal(v: VIn) -> vec3<f32> {
  let c = cos(v.ipos.z); let s = sin(v.ipos.z);
  return vec3<f32>(v.normal.x * c - v.normal.y * s, v.normal.x * s + v.normal.y * c, v.normal.z);
}
// A tree, or the green parts of a landmark: no lamp or window lights these up.
fn is_leafy(v: VIn) -> bool {
  let c = v.color.rgb;
  return floor(v.iextra.y) == 1.0 || (v.idims.z <= 0.0 && v.anchor.w < 0.004 && v.color.a < 0.5 && c.g > c.r * 1.12 && c.g > c.b * 1.35);
}
fn model_color(v: VIn) -> vec3<f32> {
  let c = v.color.rgb * mix(vec3<f32>(1.0), v.itint.rgb, v.color.a);
  return c * c * (c * 0.305306 + 0.682171) + c * 0.012523; // sRGB → linear
}
