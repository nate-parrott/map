//#include common
//#include model_vertex
struct VOut { @builtin(position) pos: vec4<f32>, @location(0) color: vec4<f32> };
@vertex fn vs_main(v: VIn) -> VOut {
  var o: VOut;
  let w = model_world(v);
  o.pos = frame.occl_view_proj * vec4<f32>(w, 1.0);
  o.color = vec4<f32>(model_color(v), clamp(w.z / frame.params.y, 0.0, 1.0));
  // After dark this map says where light spills onto the ground, and trees give none.
  if (is_leafy(v)) {
    o.color.a *= 1.0 - frame.env.y;
    if (frame.env.y > 0.95) { o.pos = vec4<f32>(2.0, 2.0, 2.0, 1.0); }
  }
  return o;
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  return vec4<f32>(i.color.rgb * min(1.0, i.color.a * 3.0 + 0.12), i.color.a);
}
