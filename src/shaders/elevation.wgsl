@group(1) @binding(6) var elevation_tex: texture_2d<f32>;
@group(1) @binding(7) var elevation_sampler: sampler;

// Camera-relative coordinates keep sub-pixel precision at street zoom.
// Spare frame components hold UV origin, UV scale, focus elevation and gain.
fn height_at(p: vec2<f32>) -> f32 {
  if (frame.grain_b.w == 0.0) { return 0.0; } // a flat city
  let uv = vec2<f32>(frame.eye.w, frame.sun_color.w) + p * frame.sky_color.w * vec2<f32>(1.0,-1.33333333);
  let rg = textureSampleLevel(elevation_tex, elevation_sampler, uv, 0.0).rg;
  let metres = dot(rg,vec2<f32>(16320.0,63.75));
  let dz = (metres-frame.bounce_color.w)*frame.grain_b.w;
  let cap = frame.viewport.y * 0.145;
  return cap*tanh(dz/cap);
}
