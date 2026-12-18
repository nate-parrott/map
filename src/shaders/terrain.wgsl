//#include common
//#include elevation
@group(1) @binding(0) var map_tex: texture_2d<f32>;
@group(1) @binding(1) var map_sampler: sampler;
struct VOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) uv: vec3<f32>,
  @location(1) slope: vec2<f32>,
};
// Intersect each grid ray with the reference plane. The texture is a perspective render of that
// plane, maybe from where the camera was a frame ago, so interpolate homogeneous UVs.
// draw: rows x, y and w of that render's matrix, for a point (x, y, 1) on the plane.
@vertex fn vs_main(@location(0) grid: vec2<f32>) -> VOut {
  let rows = transpose(frame.view_proj);
  let right = rows[0].xyz;
  let up = rows[1].xyz;
  let ray = rows[3].xyz + frame.viewport.w * (grid.x * right / dot(right,right) + grid.y * up / dot(up,up));
  let w = -frame.eye.z / ray.z;
  let p = frame.eye.xy + ray.xy*w;
  var o: VOut;
  o.pos = frame.view_proj * vec4<f32>(p,height_at(p),1.0);
  // from the terrain rather than from the triangles, whose facets would show
  let e = 6.0;
  o.slope = vec2<f32>(height_at(p+vec2<f32>(e,0.0))-height_at(p-vec2<f32>(e,0.0)), height_at(p+vec2<f32>(0.0,e))-height_at(p-vec2<f32>(0.0,e))) / (2.0*e);
  let on = vec3<f32>(p, 1.0);
  let sheet = vec3<f32>(dot(draw.origin.xyz, on), dot(draw.size.xyz, on), dot(draw.misc.xyz, on));
  o.uv = vec3<f32>((sheet.xy + sheet.z) * 0.5, sheet.z);
  return o;
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  let base = textureSample(map_tex,map_sampler,i.uv.xy/i.uv.z);
  let normal = normalize(vec3<f32>(-i.slope,1.0));
  let key = dot(normal,frame.sun_dir.xyz)-frame.sun_dir.z;
  return vec4<f32>(base.rgb*(1.0+clamp(key*0.32,-0.23,0.1)),1.0);
}
