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
  viewport: vec4<f32>,      // css px w, h; height buildings are cut at, px (0 = whole)
  env: vec4<f32>,           // time s, night 0..1, wet 0..1, settled snow 0..1
  sky: vec4<f32>,           // cloud cover, fog, wind, transit focus (dims everything else)
  fall: vec4<f32>,          // rain, snowfall, shadow samples (0 none, 1 few, 2 full), clay grain on/off
  cloud_a: vec4<f32>,       // drifting cloud shadow: xy offset, scale, octave weight
  cloud_b: vec4<f32>,
  fill_color: array<vec4<f32>, 32>,   // rgb, bevel px
  fill_style: array<vec4<f32>, 32>,   // pattern
  line_color: array<vec4<f32>, 32>,   // rgb, width px
  line_casing: array<vec4<f32>, 32>,  // rgb, profile
  zoom_history: array<vec4<f32>, 4>,
};
struct Draw {
  origin: vec4<f32>,  // world-px of the tile's north-west corner, z = tile size px
  size: vec4<f32>,    // px per detail metre, px per footprint metre, pow, height boost
  misc: vec4<f32>,    // minimum and maximum recent zoom, line mode, -
};
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(1) var<uniform> draw: Draw;

fn tile_to_world(p: vec2<f32>) -> vec2<f32> {
  return vec2<f32>(draw.origin.x + p.x * draw.origin.z, draw.origin.y - p.y * draw.origin.z);
}
