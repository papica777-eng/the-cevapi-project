import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';

export default defineConfig({
  site: 'https://cevapi.digitalworldau.com',
  base: '/',
  output: 'static',
  outDir: './docs',
  integrations: [svelte()],
});
