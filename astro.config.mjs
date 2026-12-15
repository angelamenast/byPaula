// @ts-check
import { defineConfig } from 'astro/config';

// Cambia `site` por tu dominio real cuando lo tengas (ej. Cloudflare Pages).
export default defineConfig({
  site: 'https://mimo-bakery.pages.dev',
  build: { inlineStylesheets: 'auto' },
  vite: { build: { chunkSizeWarningLimit: 900 } },
});
