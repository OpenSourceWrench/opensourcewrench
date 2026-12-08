// Draws each build's diagrams-src/ into assets/diagrams/*.svg.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createElement, type FC } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { buildFolders } from '../src/builds/load';

/** Asset ID to SVG. Each file carries its own styles, so it looks right on its own. */
export async function renderDiagrams(buildDir: string): Promise<Record<string, string>> {
  const src = resolve(buildDir, 'diagrams-src');
  if (!existsSync(src)) return {};
  const { diagrams } = (await import(pathToFileURL(join(src, 'registry.ts')).href)) as { diagrams: Record<string, FC> };
  const css = readFileSync(join(src, 'diagram.css'), 'utf8').trim();
  return Object.fromEntries(
    Object.entries(diagrams).map(([id, component]) => {
      // The prefix keeps IDs different between files, because a page can hold several.
      const svg = renderToStaticMarkup(createElement(component), { identifierPrefix: `${id}-` });
      return [id, svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace('<defs>', `<style>${css}</style><defs>`) + '\n'];
    }),
  );
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  for (const dir of buildFolders()) {
    const files = Object.entries(await renderDiagrams(dir));
    if (!files.length) continue;
    const out = join(dir, 'assets/diagrams');
    mkdirSync(out, { recursive: true });
    for (const [id, svg] of files) writeFileSync(join(out, `${id}.svg`), svg);
    console.log(`${dir}: ${files.length} diagrams`);
  }
}
