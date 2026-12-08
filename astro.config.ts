import { readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { defineConfig } from 'astro/config';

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
  }],
});
