import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { CITIES } from './src/shared/cities.ts';

/** One page serves every city (see cityAt). A static host needs a copy at each address: /, /nyc and /sf. */
const pages: Plugin = {
  name: 'city-pages', apply: 'build',
  writeBundle({ dir }) {
    const html = readFileSync(`${dir}/index.html`, 'utf8'), titled = (name: string) => html.replace(/<title>.*<\/title>/, `<title>${name} · Clay Map</title>`);
    for (const c of Object.values(CITIES)) { mkdirSync(`${dir}/${c.id}`, { recursive: true }); writeFileSync(`${dir}/${c.id}/index.html`, titled(c.name)); }
    writeFileSync(`${dir}/index.html`, titled(CITIES.nyc.name));
  },
};
// Buses and ferries come through relay/. adsb.fi turns servers like that away, so planes are live in development only.
const proxy = {
  // everything flying within 22 nautical miles; personal, non-commercial use, at most one request a second
  '/feed/planes': { target: 'https://opendata.adsb.fi', changeOrigin: true, rewrite: () => '/api/v3/lat/40.72/lon/-73.95/dist/22' },
};
export default defineConfig({ plugins: [pages], build: { target: 'es2022' }, server: { proxy, watch: { ignored: ['**/data/**', '**/public/tiles/**', '**/content/**'] } } });
