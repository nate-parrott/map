import { defineConfig } from 'vite';
// The bus and ferry feeds don't allow cross-origin reads. Whatever hosts this in production
// needs the same four routes.
const proxy = {
  '/feed/bus-trips': { target: 'https://gtfsrt.prod.obanyc.com', changeOrigin: true, rewrite: () => '/tripUpdates' },
  '/feed/ferry-trips': { target: 'https://nycferry.connexionz.net', changeOrigin: true, rewrite: () => '/rtt/public/utility/gtfsrealtime.aspx/tripupdate' },
  '/feed/bus': { target: 'https://gtfsrt.prod.obanyc.com', changeOrigin: true, rewrite: () => '/vehiclePositions' },
  '/feed/ferry': { target: 'https://nycferry.connexionz.net', changeOrigin: true, rewrite: () => '/rtt/public/utility/gtfsrealtime.aspx/vehicleposition' },
};
export default defineConfig({ build: { target: 'es2022' }, preview: { proxy }, server: { proxy, watch: { ignored: ['**/data/**', '**/public/tiles/**', '**/content/**'] } } });
