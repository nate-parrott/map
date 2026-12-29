import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { CITIES, type City } from './src/shared/cities.ts';
import { ERAS } from './src/shared/eras.ts';

/** Where the site is published: the og:url in index.html. */
const SITE = /og:url" content="([^"]+)/.exec(readFileSync(new URL('./index.html', import.meta.url), 'utf8'))![1];
/**
 * What every visit needs first, asked for by the page itself: the script that will use it (src/app/early.ts) is still on its way then, and so is the
 * stylesheet that names the font.
 */
const early = (c: City, base: string, font: string) => {
  const past = c.id === 'nyc' ? ERAS.map((e) => e.id) : [], code = `{const y=new URLSearchParams(location.search).get('year'),p=${JSON.stringify(past)}.includes(y),s='${c.id}'+(p?'-'+y:''),g=(u)=>[u,fetch(u).catch(()=>null)];window.early=Object.fromEntries([g('${base}tiles/'+s+'/first.json'),...(p&&y!=='1609'?[g('${base}life/'+s+'.json')]:[])])}`;
  return `<link rel="preload" as="font" type="font/woff2" crossorigin href="${base}assets/${font}">\n<script>${code}</script>\n</head>`;
};
/** One page serves every city (see cityAt). A static host needs a copy at each address: /nyc, /sf and whatever `path` says. */
const pages: Plugin = {
  name: 'city-pages', apply: 'build',
  writeBundle({ dir }) {
    const base = new URL(SITE).pathname, font = readdirSync(`${dir}/assets`).find((f) => /^quicksand-latin-wght/.test(f))!;
    const html = readFileSync(`${dir}/index.html`, 'utf8'), page = (c: City) => html.replace(/<title>.*<\/title>/, `<title>${c.name} · Clay Map</title>`).replace(/(property="og:title" content=")[^"]*/, `$1${c.name} · Clay Map`)
      .replace(/((?:property="og:|name=")description" content=")[^"]*/g, `$1${c.blurb}`).replace(/(property="og:url" content=")[^"]*/, `$1${SITE}${c.path}`).replaceAll('og-nyc.jpg', `og-${c.id}.jpg`).replace('</head>', () => early(c, base, font));
    rmSync(`${dir}/index.html`); // GitHub Pages answers with 404.html where there is no page
    for (const c of Object.values(CITIES)) for (const at of new Set([c.id, c.path])) { mkdirSync(`${dir}/${at}`, { recursive: true }); writeFileSync(`${dir}/${at}/index.html`, page(c)); }
  },
};
/** Without tiles of one's own (`npm run bake`), `npm run dev` shows the published ones. */
const proxy = existsSync(new URL('./public/tiles', import.meta.url)) ? undefined : { '/tiles': { target: SITE, changeOrigin: true } };
export default defineConfig(({ command }) => ({ base: command === 'build' ? new URL(SITE).pathname : '/', plugins: [pages], build: { target: 'es2022', rolldownOptions: { input: ['index.html', '404.html'] } }, server: { proxy, watch: { ignored: ['**/data/**', '**/public/tiles/**', '**/content/**'] } } }));
