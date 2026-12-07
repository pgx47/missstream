import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { frontmatterLastmod, contentUrl } from './src/lib/sitemap-lastmod.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));

// Dates réelles des contenus -> <lastmod> fiable dans le sitemap.
function readLastmods() {
  const dates = new Map();
  const sources = [
    ['src/content/guides', '/articles/'],
    ['src/content/news', '/actualites/'],
  ];
  for (const [dir, prefix] of sources) {
    for (const file of readdirSync(path.join(ROOT, dir))) {
      if (!file.endsWith('.mdx')) continue;
      const date = frontmatterLastmod(readFileSync(path.join(ROOT, dir, file), 'utf8'));
      if (date) dates.set(contentUrl(prefix, file), date);
    }
  }
  return dates;
}

const LASTMOD = readLastmods();

export default defineConfig({
  site: 'https://missstream.xyz',
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.includes('/go/'),
      serialize(item) {
        const pathname = new URL(item.url).pathname.replace(/\/?$/, '/');
        const lastmod = LASTMOD.get(pathname);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
