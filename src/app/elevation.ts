import { Elevation, WIDTH, HEIGHT } from '../engine/elevation.ts';

export async function loadElevation() {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d')!;
  await Promise.all(Array.from({length: 12}, async (_, i) => {
    const x = i%4, y = Math.floor(i/4), image = new Image();
    image.src = './terrain/' + (653+x) + '-' + (1582+y) + '.png';
    await image.decode();
    ctx.drawImage(image, x*256, y*256);
  }));
  const p = ctx.getImageData(0,0,WIDTH,HEIGHT).data;
  return new Elevation(Float32Array.from({length: WIDTH*HEIGHT}, (_, i) =>
    Math.max(0, p[i*4]*256+p[i*4+1]+p[i*4+2]/256-32768)));
}
