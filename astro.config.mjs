// @ts-check
import { defineConfig } from 'astro/config';

/**
 * GitHub Pages publica en https://<usuario>.github.io/<repo>/
 * El workflow (.github/workflows/deploy.yml) pasa SITE_URL y BASE_PATH
 * automáticamente, así que no hay que escribir el nombre del repo aquí.
 * En local (npm run dev) se usa la raíz "/".
 */
const site = process.env.SITE_URL || 'http://localhost:4321';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  build: { inlineStylesheets: 'auto' },
  vite: { build: { chunkSizeWarningLimit: 900 } },
});
