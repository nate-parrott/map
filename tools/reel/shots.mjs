// Every shot of the reel: where the camera is (keys at 0..1 of the shot), the light, and how fast trains run.
const CLEAR = { cloud: .08, rain: 0, snow: 0, ground: 0, fog: 0, wet: 0, wind: .4 };
export const FPS = 30;
export const SHOTS = [
  { id: 'a', city: 'nyc', secs: 4, sun: [.07, .12], rate: 5, wait: [40.6745, -73.9965, .003], follow: true, cam: [[0, 18.0, 40.6739, -73.9960, -40, 20], [1, 16.9, 40.6739, -73.9960, -18, 16]] },
  { id: 'b', city: 'nyc', secs: 4, sun: [.1, .22], rate: 7, cam: [[0, 16.3, 40.7066, -73.9974, -20, 14], [1, 13.0, 40.7110, -74.0020, 0, 0]], text: 'New York, in clay.', at: [.35, 1] },
  { id: 'c', city: 'nyc', secs: 4, sun: [.35, .35], rate: 20, wait: [40.7131, -73.9735, .004], cam: [[0, 15.6, 40.7134, -73.9745, 34, 16], [1, 16.0, 40.7131, -73.9700, 20, 14]], text: 'The trains are real.', at: [.1, 1] },
  { id: 'd', city: 'nyc', secs: 2, sun: [.8, .8], rate: 6, cam: [[0, 15.15, 40.7262, -73.9868, -20, 18], [1, 14.85, 40.7275, -73.9878, -12, 16]], text: 'So is lunch.', at: [.06, 1] },
  { id: 'e', city: 'nyc', secs: 4, sun: [.36, -.24], rate: 9, cam: [[0, 16.3, 40.7566, -73.9862, 14, 16], [1, 16.8, 40.7584, -73.9853, 24, 18]], text: 'So is nightfall.', at: [.3, 1] },
  { id: 'f1', city: 'nyc', secs: 1, sun: [.5, .5], rate: 6, sky: { cloud: 1, rain: .9, fog: .16, wet: 1, wind: 1 }, cam: [[0, 15.9, 40.7742, -73.9740, 0, 12], [1, 15.92, 40.7744, -73.9738, 0, 12]], text: 'And the weather.', at: [0, 1], hold: true },
  { id: 'f2', city: 'nyc', secs: 1, sun: [.5, .5], rate: 6, sky: { cloud: .6, fog: .9, wet: .3, wind: .2 }, cam: [[0, 15.92, 40.7744, -73.9738, 0, 12], [1, 15.94, 40.7746, -73.9736, 0, 12]], text: 'And the weather.', at: [0, 1], hold: true },
  { id: 'f3', city: 'nyc', secs: 2, sun: [.5, .5], rate: 6, sky: { cloud: .85, snow: .9, ground: .9, fog: .1, wet: .1, wind: .6 }, cam: [[0, 15.94, 40.7746, -73.9736, 0, 12], [1, 15.99, 40.7750, -73.9732, 0, 12]], text: 'And the weather.', at: [0, 1], hold: true },
  { id: 'g', city: 'nyc', secs: 4, sun: [.8, .8], rate: 6, phone: true, cam: [[0, 13.0, 40.7484, -73.9857, 0, 0], [1, 16.6, 40.7484, -73.9857, 0, 0]], text: 'It works\non the go.', at: [.1, 1] },
  { id: 'h', city: 'sf', secs: 4, sun: [.09, .14], rate: 6, sky: { cloud: .3, fog: .35, wind: .5 }, cam: [[0, 15.0, 37.8220, -122.4790, 74, 22], [1, 14.1, 37.8165, -122.4725, 60, 18]], text: 'Also, San Francisco.', at: [.25, 1] },
  { id: 'i', city: 'sf', secs: 2, sun: [.6, .6], rate: 6, cam: [[0, 15.3, 37.7995, -122.4085, 24, 18], [1, 15.1, 37.7985, -122.4045, 30, 18]] },
  { id: 'j', city: 'nyc', secs: 4, sun: [-.05, -.4], rate: 9, cam: [[0, 15.2, 40.7240, -73.9950, -14, 10], [1, 13.2, 40.7200, -73.9900, 0, 2]], end: true },
];
export const env = (s, u) => ({ ...CLEAR, ...(s.sky || {}), sun: s.sun[0] + (s.sun[1] - s.sun[0]) * u });
/** Pictures for links to the map (public/og-*.jpg): SIZE=1200x630 node film.mjs stills nyc,sf */
export const CARDS = [
  { id: 'nyc', city: 'nyc', secs: 1, sun: [.42, .42], rate: 6, sky: { cloud: .12 }, cam: [[0, 14.35, 40.7085, -73.9985, -24, 20], [1, 14.35, 40.7085, -73.9985, -24, 20]] },
  { id: 'sf', city: 'sf', secs: 1, sun: [.42, .42], rate: 6, sky: { cloud: .12 }, cam: [[0, 14.6, 37.7990, -122.4080, 24, 20], [1, 14.6, 37.7990, -122.4080, 24, 20]] },
];
