// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Ganti `site` dengan alamat GitHub Pages Anda (https://USERNAME.github.io)
// atau domain sendiri. Jika memakai domain sendiri, ubah `base` menjadi '/'.
export default defineConfig({
  site: 'https://novionics.github.io',
  base: '/CCTVICS',
  trailingSlash: 'ignore',
  integrations: [sitemap()],
});
