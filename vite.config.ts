import { defineConfig } from 'vite';
export default defineConfig({ base: './', build: { target: 'es2022' }, server: { watch: { ignored: ['**/data/**', '**/public/tiles/**', '**/content/**'] } } });
