//#include common
struct VOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) cross: f32,          // ±1 at the painted edge, a little more at the geometry's
  @location(1) cap: f32,
  @location(2) on_tile: vec2<f32>,  // the middle of the line here, 0..1 across the tile
  @location(3) normal: vec2<f32>,
  @location(4) half_width: f32,
  @location(5) @interpolate(flat) cls: u32,
  @location(6) @interpolate(flat) fade: f32,
  @location(7) world: vec2<f32>,
};
// ext.xy extrusion (×2), ext.z cross sign, ext.w cap amount.
// dist: px along the line / zoom (×1024) at which a street the map only now has room for starts to show, 0 = always.
// cls: class, transit slot + 128 (crosswalks: class of their street + 128), slot normal xy as unorm.
@vertex fn vs_main(@location(0) pos: vec2<i32>, @location(1) ext: vec4<f32>, @location(2) cls: vec4<u32>, @location(3) dist: vec2<u32>) -> VOut {
  var o: VOut;
  var w = tile_to_world(vec2<f32>(pos) / 8192.0);
  let casing = draw.misc.z;
  let street = frame.params.w;
  let profile = u32(frame.line_casing[cls.x].w);
  var width = frame.line_color[cls.x].w;
  if (dist.y > 0u) { let from_zoom = f32(dist.y) / 1024.0; width *= smoothstep(from_zoom, from_zoom + 0.7, frame.params.x); }
  var slot = (f32(cls.y) - 128.0) * 0.5;
  o.fade = 1.0;
  if (profile == 7u) {
    width = frame.line_color[cls.y - 128u].w * 0.86;
    slot = 0.0;
    o.fade = smoothstep(16.3, 16.9, frame.params.x) * (1.0 - casing);
  }
  let paved = step(3.5, f32(profile)) * street;
  // Hair-thin lines keep one solid pixel and fade instead of breaking up.
  let thin = max(width, 1.0);
  o.fade *= clamp(width, 0.0, 1.0);
  let rim = mix(clamp(width * 0.13, 0.5, 2.6) * smoothstep(1.2, 2.6, width), width * select(0.23, 0.05, profile == 6u), paved);
  var hw = thin * 0.5 + casing * rim;
  if (width < 0.12 || o.fade < 0.01) { hw = 0.0; }
  let pad = select(0.0, 0.75, hw > 0.0);
  let sn = (vec2<f32>(cls.zw) / 127.5 - 1.0) * vec2<f32>(1.0, -1.0);
  w += sn * slot * width * 1.02;
  let n = vec2<f32>(ext.x, -ext.y) * 2.0;
  w += n * (hw + pad);
  o.pos = frame.view_proj * vec4<f32>(w, 0.0, 1.0);
  let over = (hw + pad) / max(hw, 0.01);
  o.cross = ext.z * over;
  o.cap = ext.w * over;
  o.on_tile = vec2<f32>(pos) / 8192.0;
  o.normal = n * ext.z;
  o.half_width = hw;
  o.cls = cls.x;
  o.world = w;
  return o;
}
// Marks along a line (sleepers, dashes, lamps) stand at fixed places on the map: at every 2^-k of it, so
// that zooming in never moves one and only adds more halfway between, which grow in.
struct Beat {
  mark: f32,  // px along the line to the nearest mark
  half: f32,  // the same for those in between
  grow: f32,  // 0..1: how far those have come
};
// `want`: px between marks, at least (at most twice that). `aside`: a second row, a third of the way along.
// Counted along x or y, whichever the line runs with more, so tiles and zoom levels agree without measuring from its start.
fn beat(i: VOut, want: f32, drift: f32, aside: bool) -> Beat {
  let n = abs(normalize(i.normal + vec2<f32>(1e-5)));
  let px = select(i.on_tile.y, i.on_tile.x, n.y >= n.x) * draw.origin.z;
  let level = frame.params.x + 9.0 - log2(want);
  let k = floor(level);
  let period = 512.0 * exp2(frame.params.x - k);
  // a third of the whole map, in periods: 1/3 or 2/3 past a mark, by turns
  let third = select(0.0, select(1.0, 2.0, fract(k * 0.5) > 0.25) / 3.0, aside);
  let u = fract((px - drift) / period - third);
  let stretch = period / max(n.x, n.y);
  var b: Beat;
  b.mark = (0.5 - abs(u - 0.5)) * stretch;
  b.half = abs(u - 0.5) * stretch;
  b.grow = smoothstep(0.1, 1.0, level - k);
  return b;
}
// px of a dash `half_size` long to either side of each mark, 0..1
fn dashes(b: Beat, half_size: f32) -> f32 {
  return max(clamp(half_size + 0.5 - b.mark, 0.0, 1.0), clamp((half_size + 0.5) * b.grow - b.half, 0.0, 1.0));
}
fn stripe(x: f32, half_size: f32) -> f32 { return clamp(half_size + 0.5 - abs(x), 0.0, 1.0); }
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  let share = ground_share(i.world);
  if (share <= 0.0 || !world_in_part(i.world)) { discard; }
  let d = length(vec2<f32>(i.cross, i.cap));
  let aa = max(fwidth(d), 1e-4);
  var alpha = clamp((1.0 - d) / aa + 0.5, 0.0, 1.0) * i.fade;
  let casing = draw.misc.z;
  let street = frame.params.w;
  let col = frame.line_color[i.cls].rgb;
  let cas = frame.line_casing[i.cls];
  let profile = u32(cas.w);
  var c = col;
  if (casing > 0.5) {
    c = cas.rgb;
    if (profile == 1u) {
      // Transit casts a soft contact shadow instead of a hard outline.
      alpha *= 0.55 * smoothstep(1.0, 0.75, d);
    }
    if (profile == 3u) { alpha = 0.0; }
    if (profile >= 4u && street > 0.0) {
      // Pavement: slabs, and a seam where it meets the lots.
      let slabs = beat(i, 4.0 * exp2(0.5 * (frame.params.x - 17.0)), 0.0, false);
      let joint = max(stripe(slabs.mark, 0.1), stripe(slabs.half, 0.1) * slabs.grow);
      c *= 1.0 - street * (joint * 0.07 * smoothstep(8.0, 14.0, i.half_width) + 0.16 * stripe((d - 1.0) * i.half_width, 1.0));
    }
  } else if (profile == 0u || profile == 4u || profile == 5u || profile == 6u) {
    // Pressed ribbon: flat, with a thin rounded shoulder.
    let lit = dot(normalize(i.normal + vec2<f32>(1e-5)), normalize(frame.sun_dir.xy)) * i.cross;
    c *= 1.0 + lit * 0.10 * smoothstep(0.55, 1.0, abs(i.cross)) * (1.0 - street);
    if (profile >= 4u && street > 0.0) {
      let x = i.cross * i.half_width;
      let s = clamp(i.half_width / 16.0, 0.55, 2.4);
      let paint = street * smoothstep(5.0, 8.0, i.half_width) * (1.0 - smoothstep(0.4, 0.9, abs(i.cap)));
      c *= 1.0 - 0.10 * street * smoothstep(0.72, 1.0, abs(i.cross));
      // curb
      c = mix(c, cas.rgb * 0.80, street * stripe(abs(x) - i.half_width, 0.5 * s + 0.4) * 0.85 * step(i.cap, 0.02));
      // pools under the street lamps, one side then the other
      if (frame.env.y > 0.0) {
        let lamps = beat(i, 36.0 * exp2(0.5 * (frame.params.x - 16.0)), 0.0, x > 0.0);
        let off = abs(x) - i.half_width * 0.8;
        let wide = 90.0 * s * s;
        let pool = exp(-lamps.mark * lamps.mark / wide) + lamps.grow * exp(-lamps.half * lamps.half / wide);
        c += frame.street.rgb * frame.street.w * frame.env.y * street * pool * exp(-off * off / wide) * step(i.cap, 0.02);
      }
      let dash = dashes(beat(i, 16.0 * exp2(0.5 * (frame.params.x - 16.0)), 0.0, false), 5.0 * s);
      if (profile == 5u) { c = mix(c, vec3<f32>(0.93, 0.73, 0.25) * mix(1.0, 0.5, frame.env.y), paint * stripe(abs(x) - 1.5 * s, 0.45 * s) * 0.9); }
      if (profile == 6u) { c = mix(c, vec3<f32>(0.95, 0.94, 0.90) * mix(1.0, 0.5, frame.env.y), paint * dash * stripe(abs(x) - i.half_width * 0.34, 0.5 * s) * 0.8); }
    }
  } else if (profile == 1u) {
    // Clay coil: full half-cylinder shading.
    let nz = sqrt(max(0.0, 1.0 - d * d));
    let n = vec3<f32>(normalize(i.normal + vec2<f32>(1e-5)) * i.cross, nz);
    let l = dot(normalize(n + vec3<f32>(0.0, 0.0, 0.25)), frame.sun_dir.xyz);
    c = c * (0.62 + 0.48 * max(l, 0.0)) + vec3<f32>(0.22) * pow(max(l, 0.0), 14.0);
    c *= 1.0 + frame.signs.y * frame.env.y;
  } else if (profile == 2u) {
    // Rails: sleepers across, two rails along.
    let near = smoothstep(1.35, 2.3, i.half_width);
    if (near > 0.0) {
      let tie = dashes(beat(i, i.half_width * 1.2, 0.0, false), i.half_width * 0.3);
      let rail = smoothstep(0.12, 0.06, abs(abs(i.cross) - 0.5));
      let track = mix(mix(vec3<f32>(0.80, 0.72, 0.63), vec3<f32>(0.50, 0.38, 0.30), tie), vec3<f32>(0.45, 0.43, 0.45), rail);
      c = mix(c, track, near);
    }
  } else if (profile == 7u) {
    // Crosswalk bars.
    let n = max(2.0, round(i.half_width / 3.4));
    let bar = abs(fract(i.cross * n * 0.5 + 0.25 * n) - 0.5);
    alpha *= smoothstep(0.30, 0.22, bar) * 0.85;
  } else {
    alpha *= dashes(beat(i, 9.0, frame.env.x * 2.0 * exp2(frame.params.x - 14.0), false), 2.6) * 0.5;
  }
  if (frame.sky.w > 0.0) {
    let g = vec3<f32>(dot(c, vec3<f32>(0.30, 0.59, 0.11)));
    c = mix(c, select(g, g * 0.45 + 0.42, profile == 1u), frame.sky.w * select(0.55, 0.85, profile == 1u));
  }
  return vec4<f32>(c * alpha, alpha) * share;
}
