//#include common
// The inside of a tour's helicopter, seen from the pilot's seat: the frame of the windshield, two thin struts, the dashboard and the sweep of the rotor.
// It is worked out in screen px from how far each point is from the edge of the glass, so it fits any window. Small, it is the whole helicopter from behind, on the way in or out: its body in the tour's color, its glass dark. As the body's edges pass the window's, the glass clears and what is left of the body is the frame.
struct VIn {
  @location(0) corner: vec2<f32>,
  @location(1) place: vec4<f32>,   // its middle, css px from the top left; its width and height
  @location(2) state: vec4<f32>,   // how big it is, 1 = one sits in it; how it is turned, radians; opacity; how dark the glass still is
  @location(3) tint: vec4<f32>,    // linear; w: turns of the rotor
  @location(5) clay: vec4<f32>,    // linear
  @location(4) dash: vec4<f32>,    // half the dashboard's width, its height, the sill beside it, px; 1 = with struts
};
struct VOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) at: vec2<f32>,
  @location(1) @interpolate(flat) place: vec4<f32>,
  @location(2) @interpolate(flat) state: vec4<f32>,
  @location(3) @interpolate(flat) tint: vec4<f32>,
  @location(4) @interpolate(flat) dash: vec4<f32>,
  @location(5) @interpolate(flat) clay: vec4<f32>,
};
@vertex fn vs_main(v: VIn) -> VOut {
  var o: VOut;
  o.pos = vec4<f32>(v.corner, 0.0, 1.0);
  let q = vec2<f32>(v.corner.x * 0.5 + 0.5, 0.5 - v.corner.y * 0.5) * frame.viewport.xy - v.place.xy;
  let c = cos(v.state.y);
  let s = sin(v.state.y);
  // from its middle, y up
  o.at = vec2<f32>(q.x * c + q.y * s, q.x * s - q.y * c);
  o.place = v.place;
  o.state = v.state;
  o.tint = v.tint;
  o.dash = v.dash;
  o.clay = v.clay;
  return o;
}
fn rbox(p: vec2<f32>, half: vec2<f32>, r: f32) -> f32 {
  let b = abs(p) - half + r;
  return length(max(b, vec2<f32>(0.0))) + min(max(b.x, b.y), 0.0) - r;
}
fn smax(a: f32, b: f32, k: f32) -> f32 {
  let h = max(k - abs(a - b), 0.0) / k;
  return max(a, b) + h * h * k * 0.25;
}
// How far a point is outside the glass; below 0 it is on it. `half`: of all of it, as big as it is now.
fn glass(p: vec2<f32>, half: vec2<f32>, s: f32, dash: vec4<f32>) -> f32 {
  let wide = dash.w;
  // (from outside there is a good deal of body round the glass, most of it below)
  let near = smoothstep(0.35, 0.95, s);
  let side = mix(half.x * 0.20, mix(8.0, 11.0, wide) * s, near);
  let top = mix(half.y * 0.34, mix(11.0, 9.0, wide) * s, near);
  let sill = mix(half.y * 0.86, dash.z * s, near);
  let r = mix(60.0, 120.0, wide) * s;
  // the roof comes down a little toward the sides
  let x = p.x / half.x;
  let q = vec2<f32>(p.x, p.y + x * x * mix(8.0, 9.0, wide) * s * step(0.0, p.y));
  let box = rbox(q - vec2<f32>(0.0, (sill - top) * 0.5), vec2<f32>(half.x - side, half.y - (sill + top) * 0.5), min(r, min(half.x, half.y) * 0.7));
  let board = rbox(p + vec2<f32>(0.0, half.y), vec2<f32>(dash.x, dash.y) * s * near, 30.0 * s * near);
  return smax(box, -board, 44.0 * s);
}
// Where the struts are: how far from the nearest one's middle line, and which side of it.
fn strut(p: vec2<f32>, half: vec2<f32>) -> vec2<f32> {
  let a = vec2<f32>(half.x * 0.66, half.y);
  let b = vec2<f32>(half.x * 0.93, -half.y);
  let q = vec2<f32>(abs(p.x), p.y);
  let d = normalize(b - a);
  let bow = 16.0 * (1.0 - (q.y / half.y) * (q.y / half.y)) * half.y / 400.0;
  let off = (q.x - a.x) * d.y - (q.y - a.y) * d.x + bow;
  return vec2<f32>(off, sign(p.x));
}
fn lit(base: vec3<f32>, n: vec3<f32>, shine: f32, inside: f32) -> vec3<f32> {
  let l = normalize(vec3<f32>(-0.46, 0.66, 0.60));
  let key = pow(clamp((dot(n, l) + 0.30) / 1.30, 0.0, 1.0), 1.25);
  let sky = mix(frame.bounce_color.rgb, frame.sky_color.rgb, n.y * 0.5 + 0.5);
  let night = frame.env.y;
  // (inside a cabin less of the day arrives; after dark the instruments light it)
  var c = base * (frame.sun_color.rgb * key * 0.72 + sky * 0.80);
  c += base * vec3<f32>(1.0, 0.66, 0.36) * (0.50 + 0.35 * max(-n.y, 0.0)) * night * inside;
  let h = normalize(l + vec3<f32>(0.0, 0.0, 1.0));
  c += frame.sun_color.rgb * shine * pow(max(dot(n, h), 0.0), 14.0);
  c = c * (1.0 + c * 0.10) / (1.0 + c * 0.42);
  c = pow(max(c, vec3<f32>(0.0)), vec3<f32>(1.0 / 2.2)) * 1.06;
  return min(c, vec3<f32>(1.0));
}
// `c` over `under`; both premultiplied
fn over(c: vec4<f32>, under: vec4<f32>) -> vec4<f32> { return c + under * (1.0 - c.a); }
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  let p = i.at;
  let s = i.state.x;
  // far off it is round, like the helicopter
  let half = mix(vec2<f32>(1.12, 1.0) * min(i.place.z, i.place.w) * 0.5, i.place.zw * 0.5, smoothstep(0.42, 0.92, s));
  let wide = i.dash.w;
  let shut = i.state.w;
  let d = glass(p, half * s, s, i.dash);
  let e = 1.0 / frame.params.z;
  let tint = i.tint.rgb;
  // the outside of the hull: past the screen once one is in
  let shell = rbox(p, half * s * mix(1.0, 1.5, smoothstep(0.35, 1.0, s)), min(half.x, half.y) * s * 0.98);
  let whole = clamp(0.5 - shell / e, 0.0, 1.0);
  if (whole <= 0.0) { return vec4<f32>(0.0); }
  var out = vec4<f32>(0.0);
  if (d < e) {
    // the glass, seen from outside: dark, with the sky in it
    let up = clamp(p.y / (half.y * s) * 0.5 + 0.5, 0.0, 1.0);
    let gleam = smoothstep(0.10, 0.0, abs(p.x / (half.x * s) + 0.36 - 0.22 * up)) * smoothstep(0.35, 0.75, up);
    let pane = mix(vec3<f32>(0.105, 0.145, 0.185), vec3<f32>(0.30, 0.41, 0.50), up * up * 0.8 + gleam * 0.5) * (1.0 - 0.55 * frame.env.y);
    let dark = shut * 0.94;
    let glassy = vec4<f32>(pane * dark, dark);
    // the rotor sweeps by above
    let hub = vec2<f32>(p.x, (p.y - half.y - 0.20 * half.y) * 3.1);
    let r = length(hub) / (half.x * 1.02 + half.y * 0.18);
    let turn = atan2(hub.y, hub.x) * 1.5 + i.tint.w * 9.42478;
    let blade = pow(abs(cos(turn)), 22.0);
    let sweep = (0.045 + 0.17 * blade) * smoothstep(1.0, 0.94, r) * smoothstep(0.10, 0.35, r) * s;
    out = vec4<f32>(vec3<f32>(0.13, 0.11, 0.13) * sweep, sweep);
    // the frame keeps some light off what is right beside it
    let shade = 0.30 * exp(d / (15.0 * s)) + 0.10 * exp(d / (70.0 * s));
    out = over(vec4<f32>(vec3<f32>(0.09, 0.06, 0.08) * shade, shade), over(glassy, out));
    if (wide > 0.5 && s > 0.5) {
      let t = strut(p, half * s);
      let w = 4.2 * s;
      let shaded = 0.22 * exp(-max(abs(t.x + 3.0 * s * t.y) - w, 0.0) / (6.0 * s));
      out = over(vec4<f32>(vec3<f32>(0.09, 0.06, 0.08) * shaded, shaded), out);
      let on = clamp(0.5 - (abs(t.x) - w) / e, 0.0, 1.0);
      if (on > 0.0) {
        let u = clamp(t.x / w, -1.0, 1.0);
        let n = vec3<f32>(u * t.y * 0.92 * -1.0, 0.12, sqrt(max(1.0 - u * u * 0.85, 0.05)));
        out = over(vec4<f32>(lit(tint, normalize(vec3<f32>(-n.x, n.y, n.z)), 0.05, 1.0), 1.0) * on, out);
      }
    }
  }
  if (d > -e) {
    let h = 0.75;
    var g = normalize(vec2<f32>(glass(p + vec2<f32>(h, 0.0), half * s, s, i.dash) - d, glass(p + vec2<f32>(0.0, h), half * s, s, i.dash) - d) + vec2<f32>(1e-5));
    let k = d / s;
    let board = rbox(p + vec2<f32>(0.0, half.y), vec2<f32>(i.dash.x, i.dash.y) * s, 30.0 * s) / s;
    // rubber round the glass, then a fat rounded edge of clay
    let rim = clamp((k - 3.0) / 12.0, 0.0, 1.0);
    let lean = 1.5 * pow(1.0 - rim, 1.6);
    var n = vec3<f32>(-g * lean, 1.0);
    // a thumb has been over it
    n += vec3<f32>(0.055 * sin(p.x * 0.021 + 1.7 * sin(p.y * 0.017)), 0.055 * sin(p.y * 0.026 + 1.3 * sin(p.x * 0.013)), 0.0);
    // from outside the body is round, and in the tour's color
    n += vec3<f32>(p / (half * s) * 1.5, 0.0) * shut;
    let clay = mix(i.clay.rgb, tint, smoothstep(0.0, 0.5, shut));
    var base = clay;
    // round the dashboard the trim, in the tour's color, and inside it the panel the instruments sit in
    let on_board = smoothstep(-4.0, -10.0, board) * (1.0 - smoothstep(0.0, 0.2, shut));
    let groove = smoothstep(3.0, 0.4, abs(k - 13.0)) * wide;
    n += vec3<f32>(g * (k - 13.0) * 0.5 * groove * on_board, 0.0);
    base = mix(base, clay * 0.86, smoothstep(15.0, 16.5, k) * on_board * wide);
    // (a narrow window has it all round the glass)
    base = mix(base, tint, smoothstep(3.0, 2.0, abs(k - 13.0)) * on_board * wide);
    base = mix(base, tint, smoothstep(1.7, 1.0, abs(k - 5.0)) * (1.0 - wide) * (1.0 - smoothstep(0.0, 0.2, shut)));
    var c = lit(base, normalize(n), 0.05, 1.0 - 0.9 * shut);
    let tube = clamp(k / 3.0, 0.0, 1.0);
    let rubber = lit(vec3<f32>(0.055, 0.045, 0.055), normalize(vec3<f32>(-g * (1.0 - tube * 2.0) * 1.2, 1.0)), 0.06, 1.0);
    c = mix(rubber, c, smoothstep(2.6, 3.4, k));
    out = over(vec4<f32>(c, 1.0) * clamp(0.5 + d / e, 0.0, 1.0), out);
  }
  return out * whole * i.state.z;
}
