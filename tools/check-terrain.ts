// Run with node --import tsx tools/check-terrain.ts.
import assert from 'node:assert/strict';
import { Camera, project } from '../src/engine/camera.ts';
import { Elevation, WIDTH, HEIGHT, originX, originY, density } from '../src/engine/elevation.ts';

const data = Float32Array.from({length: WIDTH*HEIGHT}, (_,i) =>
  125 + 65*Math.sin((i%WIDTH)/18) + 50*Math.cos(Math.floor(i/WIDTH)/16));
const field = new Elevation(data);
const cam = Object.assign(new Camera(), { width:1280, height:800,
  x: originX+480/density, y:originY+350/density });
const check = (x: number, y: number, sx: number, sy: number) => {
  const [a,b] = project(cam.viewProj(false),x,y,cam.heightAt(x,y),cam.width,cam.height);
  assert.ok(Math.hypot(a-sx,b-sy)<0.1, 'projection drift: '+[a-sx,b-sy]);
};
for (const elevation of [undefined, field]) for (const bearing of [0,65,180,270]) {
  for (const zoom of [12,14,16,18]) for (const [sx,sy] of [[62,125],[640,400],[1090,705]]) {
    Object.assign(cam,{ elevation, bearing, zoom, tilt:15 });
    const m = cam.toMercator(sx,sy);
    check(...cam.toWorld(...m),sx,sy);
    cam.zoomAt(zoom+0.6,sx,sy);
    check(...cam.toWorld(...m),sx,sy);
  }
}
console.log('Camera projection and zoom anchors passed');
