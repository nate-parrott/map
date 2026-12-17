import { defineConfig } from 'vite';
// Buses and ferries come through relay/. adsb.fi turns servers like that away, so planes are live in development only.
const proxy = {
  // everything flying within 22 nautical miles; personal, non-commercial use, at most one request a second
  '/feed/planes': { target: 'https://opendata.adsb.fi', changeOrigin: true, rewrite: () => '/api/v3/lat/40.72/lon/-73.95/dist/22' },
};
export default defineConfig({ build: { target: 'es2022' }, server: { proxy, watch: { ignored: ['**/data/**', '**/public/tiles/**', '**/content/**'] } } });
