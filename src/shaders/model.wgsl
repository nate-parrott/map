//#include common
//#include lighting
//#include model_vertex
//#include elevation
struct VOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) world: vec3<f32>,
  @location(1) normal: vec3<f32>,
  @location(2) color: vec4<f32>,    // a = ao
  @location(3) uv: vec2<f32>,
  @location(4) @interpolate(flat) material: u32,
  @location(5) @interpolate(flat) seed: f32,
  @location(6) @interpolate(flat) mark: vec4<f32>,
  @location(8) @interpolate(flat) opacity: f32,
  @location(7) cut: vec2<f32>,      // 1 where the model was cut off here; px below its cut
};
@vertex fn vs_main(v: VIn) -> VOut {
  var o: VOut;
  let whole = model_whole(v);
  o.opacity = mix(1.0, smoothstep(0.0, 0.85, grow_factor(v.ipos.w)), frame.rise.x);
  let top = cut_height(v);
  o.world = vec3<f32>(whole.xy, min(whole.z, top));
  o.cut = vec2<f32>(select(0.0, 1.0, whole.z > top), top - o.world.z);
  o.world.z -= sunk(v);
  // Keep the lighting and shadow coordinates relative to the ground.
  // Foundations follow the slope while the upper storeys stay level.
  let origin = tile_to_world(v.ipos.xy);
  let base = height_at(origin);
  let foot = height_at(o.world.xy);
  let lift = mix(foot, base, smoothstep(0.0, max(3.0, abs(foot-base)*2.0), o.world.z));
  let raised = o.world + vec3<f32>(0.0,0.0,lift);
  o.pos = frame.view_proj * vec4<f32>(raised, 1.0);
  o.normal = model_normal(v);
  o.color = vec4<f32>(model_color(v), v.normal.w);
  o.material = u32(v.anchor.w * 127.0 + 0.5);
  var uv = vec2<f32>(v.uv) / 256.0;
  // what is left of a cut wall keeps its windows' size
  if (o.cut.x > 0.0) { uv.y *= top / whole.z; }
  // 1: wall across footprint x, 2: across y - both get whole windows per instance.
  // 5 / 6 are the same for curtain-wall glass (4 = glass with authored uvs).
  if (o.material == 1u || o.material == 5u) { uv *= vec2<f32>(f32(v.iparams.x), f32(v.iparams.z)); }
  if (o.material == 2u || o.material == 6u) { uv *= vec2<f32>(f32(v.iparams.y), f32(v.iparams.z)); }
  if (o.material == 5u || o.material == 6u) { o.material = 4u; }
  if (o.material == 0u && is_leafy(v)) { o.material = 9u; }
  o.mark = vec4<f32>(v.itint.rgb, 1.0 - v.itint.a);
  o.uv = uv;
  o.seed = f32(v.iparams.w);
  if (v.iparams.x >= 253u) {
    // Pins (255), venue buildings (254) and trains (253) keep their place on screen but test depth as
    // if nearer, so buildings never hide them.
    if (v.iparams.x == 255u) { o.seed = -1.0; } else { o.seed += 1000.0; }
    let toward = frame.view_proj * vec4<f32>(raised + normalize(frame.eye.xyz - raised) * select(select(4.0, 46.0, v.iparams.x == 254u), 110.0, v.iparams.x == 255u), 1.0);
    o.pos.z = toward.z / toward.w * o.pos.w;
  }
  return o;
}
fn hash(p: vec2<f32>) -> f32 {
  return fract(sin(dot(p, vec2<f32>(12.9898, 78.233))) * 43758.547);
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  var n = normalize(i.normal);
  let v = normalize(frame.eye.xyz - i.world);
  var base = i.color.rgb;
  // the cut itself: one flat face of bare clay. All that was above lies flattened in it, so none of it may
  // differ in shade, or it would flicker through.
  let sliced = i.cut.x > 0.999 && i.cut.y < 0.02;
  if (sliced) { n = vec3<f32>(0.0, 0.0, 1.0); base = mix(i.mark.rgb * i.mark.rgb, vec3<f32>(0.66, 0.52, 0.38), 0.62); }
  let baked = select(i.color.a, 1.0, sliced);
  var gloss = 0.10;
  var glow = vec3<f32>(0.0);
  let night = frame.env.y;
  let fw = fwidth(i.uv);
  if (i.material >= 1u && i.material <= 4u && !sliced) {
    let cell = floor(i.uv);
    var q = fract(i.uv) - vec2<f32>(0.5, 0.48);
    var half_size = vec2<f32>(0.27, 0.31);
    if (i.material == 4u) { half_size = vec2<f32>(0.42, 0.43); }
    // Rounded-rectangle window with a pale frame and a shaded top reveal.
    let r = 0.09;
    let e = abs(q) - half_size + r;
    let d = length(max(e, vec2<f32>(0.0))) + min(max(e.x, e.y), 0.0) - r;
    let px = max(max(fw.x, fw.y), 1e-4);
    let sharp = 1.0 - smoothstep(0.35, 0.75, px);      // fade to average when sub-pixel
    let inside = smoothstep(px * 0.6, -px * 0.6, d);
    let frame_band = smoothstep(px * 0.6, -px * 0.6, d - 0.085) - inside;
    let h = hash(cell + i.seed * 3.1);
    var glass = mix(vec3<f32>(0.075, 0.13, 0.19), vec3<f32>(0.16, 0.27, 0.36), clamp(q.y + 0.5, 0.0, 1.0));
    glass = mix(glass, vec3<f32>(0.95, 0.60, 0.20), step(0.84, h) * 0.75);
    // lights come on building by building as it gets dark, and not all of one at once
    let first = 0.6 * hash(vec2<f32>(i.seed, 4.7)) + 0.15 * fract(h * 17.0);
    let dusk = smoothstep(first, first + 0.25, night);
    let lit = step(1.0 - frame.lamp_a.w * select(1.0, 0.71, i.material == 4u), h) * dusk;
    if (i.material == 4u) { glass = mix(base * 0.55, vec3<f32>(0.32, 0.55, 0.68), clamp(0.25 + q.y + h * 0.45, 0.0, 1.0)); }
    glass *= 1.0 - 0.45 * smoothstep(0.10, 0.33, q.y);
    let cover = select(0.30, 0.66, i.material == 4u);
    var wall = mix(base, mix(base, vec3<f32>(0.92, 0.86, 0.76), 0.6), frame_band * select(0.8, 0.0, i.material == 4u));
    wall = mix(wall, glass, inside);
    base = mix(mix(base, glass, cover), wall, sharp);
    let lamp = mix(frame.lamp_a.rgb, frame.lamp_b.rgb, fract(h * 7.3));
    glow += lamp * mix(dusk * cover * 0.29 * frame.lamp_b.w, lit * inside * frame.lamp_b.w, sharp);
    gloss = mix(gloss, 0.55, inside * sharp);
    n = normalize(n + vec3<f32>(0.0, 0.0, 0.10) * inside * sharp);
  }
  if (i.material == 8u) {
    // Cloud: lit all the way through, brightest where it thins out toward the sky.
    let soft = 0.5 + 0.5 * dot(n, normalize(frame.sun_dir.xyz + vec3<f32>(0.0, 0.0, 0.25)));
    let rim = pow(1.0 - max(dot(n, v), 0.0), 2.5);
    let lo = mix(vec3<f32>(0.70, 0.74, 0.86), vec3<f32>(0.16, 0.19, 0.32), night);
    let hi = mix(vec3<f32>(1.0, 0.99, 0.965), vec3<f32>(0.42, 0.46, 0.62), night);
    // creases between puffs stay in their own soft shade
    var cc = mix(lo, hi, smoothstep(0.05, 0.95, soft) * mix(0.62, 1.0, i.color.a) + rim * 0.22) * mix(vec3<f32>(1.0), normalize(frame.sun_color.rgb + vec3<f32>(0.6)) * 1.73, 0.3);
    cc *= 1.0 - frame.fall.x * 0.18;
    return vec4<f32>(cc, 1.0) * i.opacity;
  }
  // walls pale toward their cut
  if (i.cut.x > 0.0 && !sliced) {
    let fade = i.cut.x * smoothstep(frame.viewport.z * 0.45, 0.0, i.cut.y);
    base = mix(base, vec3<f32>(0.74, 0.60, 0.45), fade * 0.65);
    glow *= 1.0 - fade;
    gloss *= 1.0 - fade;
  }
  // Thumbed-clay surface: low-frequency normal wobble locked to the map.
  let g = grain(i.world.xy * 1.6 + vec2<f32>(i.world.z * 1.1, i.world.z * 1.7));
  n = normalize(n + vec3<f32>(g.ba - 0.5, (g.r - 0.5) * 0.5) * 0.20);
  base *= 0.95 + g.g * 0.10;
  if (i.material == 7u) { glow += base * (night * 1.5 + 0.12); }
  let snow = frame.env.w * smoothstep(0.35, 0.75, n.z + (g.r - 0.5) * 0.5) * step(0.0, i.seed);
  base = mix(base, vec3<f32>(0.90, 0.93, 0.97), snow);
  base *= 1.0 - frame.env.z * 0.22;
  gloss += frame.env.z * 0.35;
  base = mix(base, i.mark.rgb * i.mark.rgb, i.mark.a * 0.62);
  glow += i.mark.rgb * i.mark.rgb * i.mark.a * 0.16;

  let l = frame.sun_dir.xyz;
  let nl = dot(n, l);
  // A pin may stand inside a bigger building, so it takes no shade from what surrounds it.
  let pinned = i.seed < 0.0 || i.seed >= 1000.0;
  var sh = 1.0;
  if (!pinned) { sh = mix(shadow_narrow(i.world + n * 2.4), 0.6, frame.signs.w); }
  sh *= cloud_shade(i.world.xy);
  let wrap = clamp((nl + 0.30) / 1.30, 0.0, 1.0);
  let key = wrap * wrap * mix(0.3, 1.0, sh);
  // Warm scatter right at the terminator - the "soft clay" cue.
  let term = exp(-nl * nl * 14.0) * sh * 0.22;

  let oc = occlusion(i.world.xy + n.xy * 7.0);
  let crowd = 1.0 - select(0.62, 0.15, pinned) * smoothstep(-4.0, 34.0, oc.a - i.world.z);
  let ao = baked * crowd;
  let sky = mix(frame.bounce_color.rgb, frame.sky_color.rgb, n.z * 0.5 + 0.5);
  let bounce = oc.rgb * (1.0 - baked * 0.4) * 0.5 * select(1.0, 1.0 - night, i.material == 9u);

  var c = base * (frame.sun_color.rgb * (key + term * vec3<f32>(1.0, 0.45, 0.25)) + (sky + bounce * sky) * ao);
  let hv = normalize(l + v);
  c += frame.sun_color.rgb * pow(max(dot(n, hv), 0.0), 22.0) * gloss * sh;
  let fres = pow(1.0 - max(dot(n, v), 0.0), 3.5);
  c += frame.sky_color.rgb * fres * 0.16 * ao;
  // street light climbs the walls, and the moon catches the edges
  let leafy = i.material == 9u;
  if (!pinned && !leafy) { c += base * frame.street.rgb * night * exp(-max(i.world.z, 0.0) / mix(24.0, 46.0, frame.params.w)) * (1.0 - 0.7 * abs(n.z)); }
  c += frame.sun_color.rgb * fres * frame.far.w * night * baked * select(1.0, 0.25, leafy);
  if (pinned) { c += base * frame.signs.x * night; }
  c += glow;
  // Gentle filmic shoulder, then display encode.
  c = c * (1.0 + c * 0.10) / (1.0 + c * 0.42);
  c = pow(max(c, vec3<f32>(0.0)), vec3<f32>(1.0 / 2.2)) * 1.06;
  c = max(mix(vec3<f32>(dot(c, vec3<f32>(0.30, 0.59, 0.11))), c, frame.near.w), vec3<f32>(0.0));
  let grey = dot(c, vec3<f32>(0.30, 0.59, 0.11));
  c = mix(c, vec3<f32>(grey) * mix(vec3<f32>(0.92, 0.93, 0.98), vec3<f32>(0.75, 0.8, 0.95), night), frame.sky.w * 0.55 * (1.0 - min(1.0, i.mark.a * 4.0)));
  return vec4<f32>(c, 1.0) * i.opacity;
}
