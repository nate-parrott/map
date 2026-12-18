import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { CITIES, type City } from './src/shared/cities.ts';

/** One page serves every city (see cityAt). A static host needs a copy at each address: /, /nyc and /sf. */
const pages: Plugin = {
  name: 'city-pages', apply: 'build',
  writeBundle({ dir }) {
    const html = readFileSync(`${dir}/index.html`, 'utf8'), page = (c: City) => html.replace(/<title>.*<\/title>/, `<title>${c.name} · Clay Map</title>`).replace(/(property="og:title" content=")[^"]*/, `$1${c.name} · Clay Map`)
      .replace(/((?:property="og:|name=")description" content=")[^"]*/g, `$1${c.blurb}`).replace(/(property="og:url" content="https:\/\/[^/]*)[^"]*/, `$1${c.path}`).replaceAll('og-nyc.jpg', `og-${c.id}.jpg`);
    for (const c of Object.values(CITIES)) { mkdirSync(`${dir}/${c.id}`, { recursive: true }); writeFileSync(`${dir}/${c.id}/index.html`, page(c)); }
    writeFileSync(`${dir}/index.html`, page(CITIES.nyc));
  },
};
export default defineConfig({ plugins: [pages], build: { target: 'es2022' }, server: { watch: { ignored: ['**/data/**', '**/public/tiles/**', '**/content/**'] } } });
