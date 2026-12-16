// @ts-check
/* global console */
import { defineConfig } from 'astro/config';
import { readdirSync, readFileSync } from 'node:fs';
import { URL } from 'node:url';
import sitemap from '@astrojs/sitemap';
import tailwind from '@astrojs/tailwind';
import robotsTxt from 'astro-robots-txt';
import mdx from '@astrojs/mdx';

import cloudflare from '@astrojs/cloudflare';

const SITE = 'https://kancelariakalinowska.pl';
const BLOG_DIR = new URL('./src/content/blog/', import.meta.url);

/** Pages that carry `noindex` and therefore stay out of the sitemap. */
const NOINDEX_PATHS = ['/polityka-prywatnosci/'];

/**
 * Last-modified date per article URL, read from the frontmatter
 * (`modifiedDate` when present, otherwise `publishDate`).
 * Astro publishes an article under its lower-cased file name.
 */
function readArticleDates() {
  /** @type {Map<string, Date>} */
  const dates = new Map();
  for (const file of readdirSync(BLOG_DIR)) {
    if (!/\.mdx?$/.test(file)) continue;
    const source = readFileSync(new URL(file, BLOG_DIR), 'utf8');
    const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
    const field = (/** @type {string} */ name) =>
      frontmatter.match(new RegExp(`^${name}:\\s*["']?([^"'\\s]+)`, 'm'))?.[1];
    const date = new Date(field('modifiedDate') ?? field('publishDate') ?? '');
    if (Number.isNaN(date.getTime())) continue;
    const slug = file.replace(/\.mdx?$/, '').toLowerCase();
    dates.set(`/blog/${slug}/`, date);
  }
  return dates;
}

const articleDates = readArticleDates();
const latestArticleDate = [...articleDates.values()].sort(
  (a, b) => b.getTime() - a.getTime()
)[0];

// https://astro.build/config
export default defineConfig({
  site: SITE,
  trailingSlash: 'always',

  integrations: [
    mdx(),
    sitemap({
      filter: page => !NOINDEX_PATHS.includes(new URL(page).pathname),
      serialize(item) {
        const { pathname } = new URL(item.url);
        const lastmod =
          pathname === '/blog/' ? latestArticleDate : articleDates.get(pathname);
        if (!lastmod && pathname.startsWith('/blog/') && pathname !== '/blog/') {
          // Never throw here: the sitemap integration would drop the whole sitemap.
          console.warn(
            `[sitemap] WARNING: no publishDate or modifiedDate found for ${item.url} in src/content/blog/ (URL does not match a file name); entry kept without lastmod`
          );
        }
        return lastmod ? { ...item, lastmod: lastmod.toISOString() } : item;
      },
    }),
    robotsTxt({
      policy: [{ userAgent: '*', allow: '/', disallow: '/admin/' }],
    }),
    tailwind({
      applyBaseStyles: false,
    })
  ],

  output: 'static',

  build: {
    assets: 'assets'
  },

  adapter: cloudflare()
});
