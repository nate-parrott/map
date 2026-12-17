import { defineConfig } from 'vite';
// The bus, ferry and plane feeds don't allow cross-origin reads. Whatever hosts this in production
// needs the same five routes.
const proxy = {
  // everything flying within 22 nautical miles; personal, non-commercial use, at most one request a second
  '/feed/planes': { target: 'https://opendata.adsb.fi', changeOrigin: true, rewrite: () => '/api/v3/lat/40.72/lon/-73.95/dist/22' },
  '/feed/bus-trips': { target: 'https://gtfsrt.prod.obanyc.com', changeOrigin: true, rewrite: () => '/tripUpdates' },
  '/feed/ferry-trips': { target: 'https://nycferry.connexionz.net', changeOrigin: true, rewrite: () => '/rtt/public/utility/gtfsrealtime.aspx/tripupdate' },
  '/feed/bus': { target: 'https://gtfsrt.prod.obanyc.com', changeOrigin: true, rewrite: () => '/vehiclePositions' },
  '/feed/ferry': { target: 'https://nycferry.connexionz.net', changeOrigin: true, rewrite: () => '/rtt/public/utility/gtfsrealtime.aspx/vehicleposition' },
};
export default defineConfig({ build: { target: 'es2022' }, preview: { proxy }, server: { proxy, watch: { ignored: ['**/data/**', '**/public/tiles/**', '**/content/**'] } } });
