// Column-major 4x4 matrices.
export type Mat4 = Float32Array;
export type Vec3 = [number, number, number];
export const mat4 = (): Mat4 => new Float32Array(16);
export function mul(a: Mat4, b: Mat4): Mat4 {
  const o = mat4();
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
}
/** Right-handed perspective; zo = clip z in [0, 1] (Metal) instead of [-1, 1] (GL). */
export function perspective(fovY: number, aspect: number, n: number, f: number, zo: boolean): Mat4 {
  const o = mat4(), t = 1 / Math.tan(fovY / 2);
  o[0] = t / aspect; o[5] = t; o[11] = -1;
  if (zo) { o[10] = f / (n - f); o[14] = (n * f) / (n - f); } else { o[10] = (f + n) / (n - f); o[14] = (2 * f * n) / (n - f); }
  return o;
}
/** View matrix from an orthonormal camera basis. */
export function view(right: Vec3, up: Vec3, back: Vec3, eye: Vec3): Mat4 {
  const d = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return new Float32Array([right[0], up[0], back[0], 0, right[1], up[1], back[1], 0, right[2], up[2], back[2], 0, -d(right, eye), -d(up, eye), -d(back, eye), 1]);
}
export const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const normalize = (a: Vec3): Vec3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
