import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';

export default defineConfig({
  site: 'https://papica777-eng.github.io',
  base: '/the-cevapi-project',
  output: 'static',
  outDir: './docs',
  integrations: [svelte()],
});
