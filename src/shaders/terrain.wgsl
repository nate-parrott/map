//#include common
//#include elevation
@group(1) @binding(0) var map_tex: texture_2d<f32>;
@group(1) @binding(1) var map_sampler: sampler;
struct VOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) uv: vec3<f32>,
  @location(1) world: vec3<f32>,
};
// Intersect each grid ray with the reference plane. The texture is a
// perspective render of that plane, so interpolate homogeneous UVs.
@vertex fn vs_main(@location(0) grid: vec2<f32>) -> VOut {
  let rows = transpose(frame.view_proj);
  let right = rows[0].xyz;
  let up = rows[1].xyz;
  let ray = rows[3].xyz + frame.viewport.w * (grid.x * right / dot(right,right) + grid.y * up / dot(up,up));
  let w = -frame.eye.z / ray.z;
  let p = frame.eye.xy + ray.xy*w;
  var o: VOut;
  o.world = vec3<f32>(p,height_at(p));
  o.pos = frame.view_proj * vec4<f32>(o.world,1.0);
  o.uv = vec3<f32>(grid*0.5+0.5,1.0)*w;
  return o;
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4<f32> {
  let base = textureSample(map_tex,map_sampler,i.uv.xy/i.uv.z);
  let n = normalize(cross(dpdx(i.world),dpdy(i.world)));
  let normal = select(-n,n,n.z>0.0);
  let key = dot(normal,frame.sun_dir.xyz)-frame.sun_dir.z;
  return vec4<f32>(base.rgb*(1.0+clamp(key*0.32,-0.23,0.1)),1.0);
}
