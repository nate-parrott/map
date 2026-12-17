import assert from 'node:assert/strict';
import { Growth } from '../src/engine/growth.ts';
import { Camera } from '../src/engine/camera.ts';
import { Elevation, HEIGHT, WIDTH } from '../src/engine/elevation.ts';

const growth = new Growth();
growth.advance(16, 0);
assert.equal(growth.factor(16.1), 0);
growth.advance(16.11, 144);
assert.equal(growth.factor(16.1), 0.5);
growth.advance(16, 144);
growth.advance(16, 144);
assert.equal(growth.factor(16.1), 0);
for (const dt of [8, 16, 33, 50]) {
  growth.advance(16, 320);
  let previous = 0;
  for (let time=0; time<320; time+=dt) {
    growth.advance(16.11,dt);
    const current = growth.factor(16.1);
    assert.ok(current >= previous);
    previous = current;
  }
  assert.equal(previous,1);
}
const cam = new Camera();
cam.elevation = new Elevation(new Float32Array(WIDTH * HEIGHT)); // the hilly city's pitch
cam.towers = () => 0.85;
const pitch = (z: number) => { cam.zoom=z; return cam.pitch*180/Math.PI; };
assert.ok(pitch(14)>pitch(15) && pitch(15)>pitch(16) && pitch(16)>pitch(17));
assert.ok(Math.abs(pitch(18)-13)<0.01);
cam.towers = () => 0;
assert.ok(pitch(18)>=40);
console.log('Growth, reversal, settling and downtown pitch passed');
