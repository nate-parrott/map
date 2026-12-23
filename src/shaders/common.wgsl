struct Frame {
  view_proj: mat4x4<f32>,
  // Top-down light / occlusion renders, and world → [0,1] lookups into them. The
  // lookup matrices absorb each backend's depth-range and texture-origin conventions.
  light_view_proj: mat4x4<f32>,
  light_uv: mat4x4<f32>,
  occl_view_proj: mat4x4<f32>,
  occl_uv: mat4x4<f32>,
  eye: vec4<f32>,
  sun_dir: vec4<f32>,       // towards the sun; w = shadow texel (uv)
  sun_color: vec4<f32>,
  sky_color: vec4<f32>,
  bounce_color: vec4<f32>,
  params: vec4<f32>,        // zoom, occlusion height range px, device pixel ratio, 0 map lines .. 1 paved streets
  grain_a: vec4<f32>,       // xy offset, z scale, w weight of octave b
  grain_b: vec4<f32>,       // xy offset, z scale
  ground_rect: vec4<f32>,   // world-px rect covered by the view
  viewport: vec4<f32>,      // css px w, h; height buildings are cut at, px (0 = whole); how much more than the screen is drawn
  env: vec4<f32>,           // time s, night 0..1, wet 0..1, settled snow 0..1
  sky: vec4<f32>,           // cloud cover, fog, wind, transit focus (dims everything else)
  fall: vec4<f32>,          // rain, snowfall, shadow samples (0 none, 1 few, 2 full), clay grain on/off
  cloud_a: vec4<f32>,       // drifting cloud shadow: xy offset, scale, octave weight
  cloud_b: vec4<f32>,       // w: how strongly water mirrors what stands by it, 0 = not at all
  fill_color: array<vec4<f32>, 32>,   // rgb, bevel px
  fill_style: array<vec4<f32>, 32>,   // pattern
  line_color: array<vec4<f32>, 32>,   // rgb, width px
  line_casing: array<vec4<f32>, 32>,  // rgb, profile
  zoom_history: array<vec4<f32>, 4>,  // the last moments' zooms, for rising
  rise: vec4<f32>,          // 1 = objects rise out of the ground and fade in once due, 0 = their size follows the zoom; y: how much less extra is drawn sideways than up and down; zw: depth of the ground at the middle of the screen, and what the top adds
  // After dark (see NIGHTS in env.ts):
  lamp_a: vec4<f32>,        // window light, linear rgb; w: how many windows are lit
  lamp_b: vec4<f32>,        // the other window light; w: how bright
  street: vec4<f32>,        // light coming up from the street, linear rgb; w: pools under the lamps
  near: vec4<f32>,          // ground beside buildings, times this; w: strength of colours, all day
  far: vec4<f32>,           // ground out in the open, times this; w: moonlit edges
  signs: vec4<f32>,         // glow of pins and signs, of transit lines; how dark shadows on the ground are
};
struct Draw {
  origin: vec4<f32>,  // world-px of the tile's north-west corner, z = tile size px
  size: vec4<f32>,    // px per detail metre, px per footprint metre, pow, height boost
  misc: vec4<f32>,    // how far zoom has got objects (see grow_factor) x2, line mode, part of the tile to draw (see in_part)
};
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(1) var<uniform> draw: Draw;

fn tile_to_world(p: vec2<f32>) -> vec2<f32> {
  return vec2<f32>(draw.origin.x + p.x * draw.origin.z, draw.origin.y - p.y * draw.origin.z);
}
// While a finer tile loads, its square is drawn from a coarser one: n squares to a side, this one at
// x, y, packed as n + 128 (x + 128 y). 0 = the whole tile.
fn in_part(p: vec2<f32>) -> bool {
  let code = draw.misc.w;
  if (code <= 0.0) { return true; }
  let row = floor(code / 16384.0);
  let col = floor((code - row * 16384.0) / 128.0);
  let q = p * (code - row * 16384.0 - col * 128.0) - vec2<f32>(col, row);
  return q.x >= 0.0 && q.y >= 0.0 && q.x < 1.0 && q.y < 1.0;
}
fn world_in_part(w: vec2<f32>) -> bool {
  return in_part(vec2<f32>(w.x - draw.origin.x, draw.origin.y - w.y) / draw.origin.z);
}
