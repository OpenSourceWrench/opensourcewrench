import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import { canonicalUrl, sitemapXml } from './src/seo';

export default defineConfig({
  site: 'https://opensourcewrench.com',
  output: 'static',
  // /torque.html is served at /torque, with no redirect.
  build: { format: 'file' },
  server: { port: 5181 },
  vite: { server: { strictPort: true }, preview: { strictPort: true } },
  devToolbar: { enabled: false },
  integrations: [{
    // Astro keeps a build's data until the dev server restarts, so restart when a build's JSON changes.
    name: 'reload-builds',
    hooks: {
      'astro:config:setup': ({ command, addWatchFile }) => {
        if (command !== 'dev') return;
        const dir = process.env.BUILDS_DIR ?? 'builds';
        for (const f of readdirSync(dir, { recursive: true, encoding: 'utf8' })) if (f.endsWith('.json')) addWatchFile(resolve(join(dir, f)));
      },
    },
  }, {
    // Lists every page search engines may show. Pages marked noindex (404, printable versions) are left out.
    name: 'sitemap',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const out = fileURLToPath(dir);
        const urls = readdirSync(out, { recursive: true, encoding: 'utf8' })
          .filter((f) => f.endsWith('.html') && !/<meta name="robots" content="noindex"/.test(readFileSync(join(out, f), 'utf8')))
          .map((f) => canonicalUrl(`/${f.split('\\').join('/')}`));
        writeFileSync(join(out, 'sitemap.xml'), sitemapXml(urls));
      },
    },
  }],
});
