import { smoothstep } from './math.ts';

// Fraction of the last 288 ms spent above each object's birth zoom. This
// reverses smoothly, even when a gesture changes direction halfway through.
export class Growth {
  readonly samples = new Float32Array(16);
  low = Infinity;
  high = -Infinity;
  private elapsed = 0;
  private cursor = 0;

  advance(zoom: number, dt: number) {
    const z = Math.fround(zoom);
    if (this.low === Infinity) this.samples.fill(z);
    this.elapsed += dt;
    while (this.elapsed >= 18) {
      this.samples[this.cursor] = z;
      this.cursor = (this.cursor + 1) % this.samples.length;
      this.elapsed -= 18;
    }
    this.low = Math.min(z, ...this.samples);
    this.high = Math.max(z, ...this.samples);
    return this.low !== this.high;
  }
  factor(birth: number) {
    if (birth < this.low) return 1;
    if (birth >= this.high) return 0;
    let count = 0;
    for (const z of this.samples) if (z > birth) count++;
    return smoothstep(0, 1, count / this.samples.length);
  }
}
