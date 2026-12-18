//#include lens
// Every point spread to a disc as wide as it is out of focus. Alpha: how much of what is here is
// the blurred edge of something nearer.
@group(1) @binding(0) var src_tex: texture_2d<f32>;
@group(1) @binding(1) var src_smp: sampler;
const TAPS = 56;
// lights stay lights: weighed by brightness, they show as discs rather than fade into the average
fn bright(c: vec3<f32>) -> f32 { let l = max(c.r, max(c.g, c.b)); return 1.0 + 5.0 * l * l * l * l; }
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  let here = textureSampleLevel(src_tex, src_smp, i.uv, 0.0);
  let mine = here.a * 2.0 - 1.0;
  let widest = draw.origin.z;
  var sum = here.rgb * bright(here.rgb);
  var total = bright(here.rgb);
  var over = 0.0;
  var turn = vec2<f32>(1.0, 0.0);
  for (var k = 1; k <= TAPS; k++) {
    // golden angle
    turn = vec2<f32>(turn.x * -0.737369 - turn.y * 0.675490, turn.x * 0.675490 + turn.y * -0.737369);
    let r = widest * sqrt(f32(k) / f32(TAPS));
    let s = textureSampleLevel(src_tex, src_smp, i.uv + turn * r * draw.origin.xy, 0.0);
    let its = s.a * 2.0 - 1.0;
    let nearer = its < mine - 0.02;
    // what lies behind can't spread over what is in front of it
    let reach = select(min(abs(its), abs(mine)), abs(its), nearer) * widest;
    let w = smoothstep(r - 1.0, r + 1.0, reach);
    let b = w * bright(s.rgb);
    sum += s.rgb * b;
    total += b;
    over += select(0.0, w, nearer);
  }
  return vec4<f32>(sum / total, clamp(over / f32(TAPS) * 2.0, 0.0, 1.0));
}
