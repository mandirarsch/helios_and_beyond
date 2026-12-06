import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://mandirarsch.github.io',
  base: '/helios_and_beyond',
  markdown: {
    shikiConfig: {
      theme: 'github-dark-dimmed',
    },
  },
});
