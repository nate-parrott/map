//#include common
// A photo of a model: sharp along a strip across the middle, blurred before and behind it.
//   draw.origin: size of a pixel of the blurred copy (uv) x2, widest blur (its px), how much (0..1)
//   draw.size:   near and far plane, which way the view faces on the ground x2
//   draw.misc:   1 / how far the ground goes on towards the viewer, and away; share of that in focus; texture origin top-left
struct VOut { @builtin(position) pos: vec4<f32>, @location(0) uv: vec2<f32>, @location(1) ray: vec3<f32> };
@vertex fn vs_main(@builtin(vertex_index) id: u32) -> VOut {
  var o: VOut;
  let c = vec2<f32>(f32((id << 1u) & 2u), f32(id & 2u));
  let q = c * 2.0 - 1.0;
  o.pos = vec4<f32>(q, 0.0, 1.0);
  o.uv = vec2<f32>(c.x, mix(c.y, 1.0 - c.y, draw.misc.w));
  let rows = transpose(frame.view_proj);
  o.ray = rows[3].xyz + q.x * rows[0].xyz / dot(rows[0].xyz, rows[0].xyz) + q.y * rows[1].xyz / dot(rows[1].xyz, rows[1].xyz);
  return o;
}
// How blurred something is: -1 (as near as it gets) .. 0 (in focus) .. 1 (as far). It goes by the
// ground it stands on, so a tower is as sharp at its top as at its foot.
fn defocus(ray: vec3<f32>, depth: f32) -> f32 {
  let near = draw.size.x;
  var from_eye = near * draw.size.y / (draw.size.y - depth * (draw.size.y - near));
  // (what's on is squeezed in here, see model_body.wgsl)
  if (from_eye < near * 1.0505) { from_eye = near * (1.0 + (from_eye / near - 1.01) * 275.0); }
  // (flat ground leaves no depth: it is where the ray comes down)
  let away = select(from_eye, -frame.eye.z / min(ray.z, -0.05), depth >= 1.0);
  let along = dot(frame.eye.xy + ray.xy * away, draw.size.zw);
  let t = abs(along) * select(draw.misc.x, draw.misc.y, along > 0.0);
  return sign(along) * smoothstep(draw.misc.z, 1.0, t) * draw.origin.w;
}
