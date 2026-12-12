//#include common
//#include model_vertex
@vertex fn vs_main(v: VIn) -> @builtin(position) vec4<f32> {
  return frame.light_view_proj * vec4<f32>(model_world(v), 1.0);
}
@fragment fn fs_main() -> @location(0) vec4<f32> { return vec4<f32>(0.0); }
