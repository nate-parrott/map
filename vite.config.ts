import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { CITIES, type City } from './src/shared/cities.ts';

/** Where the site is published: the og:url in index.html. */
const SITE = /og:url" content="([^"]+)/.exec(readFileSync(new URL('./index.html', import.meta.url), 'utf8'))![1];
/** One page serves every city (see cityAt). A static host needs a copy at each address: /nyc, /sf and whatever `path` says. */
const pages: Plugin = {
  name: 'city-pages', apply: 'build',
  writeBundle({ dir }) {
    const html = readFileSync(`${dir}/index.html`, 'utf8'), page = (c: City) => html.replace(/<title>.*<\/title>/, `<title>${c.name} · Clay Map</title>`).replace(/(property="og:title" content=")[^"]*/, `$1${c.name} · Clay Map`)
      .replace(/((?:property="og:|name=")description" content=")[^"]*/g, `$1${c.blurb}`).replace(/(property="og:url" content=")[^"]*/, `$1${SITE}${c.path}`).replaceAll('og-nyc.jpg', `og-${c.id}.jpg`);
    rmSync(`${dir}/index.html`); // GitHub Pages answers with 404.html where there is no page
    for (const c of Object.values(CITIES)) for (const at of new Set([c.id, c.path])) { mkdirSync(`${dir}/${at}`, { recursive: true }); writeFileSync(`${dir}/${at}/index.html`, page(c)); }
  },
};
/** Without tiles of one's own (`npm run bake`), `npm run dev` shows the published ones. */
const proxy = existsSync(new URL('./public/tiles', import.meta.url)) ? undefined : { '/tiles': { target: SITE, changeOrigin: true } };
export default defineConfig(({ command }) => ({ base: command === 'build' ? new URL(SITE).pathname : '/', plugins: [pages], build: { target: 'es2022', rolldownOptions: { input: ['index.html', '404.html'] } }, server: { proxy, watch: { ignored: ['**/data/**', '**/public/tiles/**', '**/content/**'] } } }));
