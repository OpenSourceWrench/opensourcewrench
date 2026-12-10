// A build as a zip: its JSON, its pictures, the license, and a short README.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { strToU8, zipSync, type Zippable } from 'fflate';
import { DISCLAIMER, DISCLAIMER_TITLE } from './disclaimer';
import { engineName, revisionLabel } from './labels';
import type { FullBuild } from './load';
import { tagName } from './revisions';

const json = (v: unknown) => strToU8(JSON.stringify(v, null, 2) + '\n');

/** The file's name says which revision it is, such as my-build-r1. */
export function zipName(b: FullBuild) {
  const { number, date } = b.build.revisions[0];
  return `${tagName(b.slug, number)}${date ? '' : '-draft'}`;
}

export function zipBuild(b: FullBuild): Uint8Array<ArrayBuffer> {
  const files: Zippable = {
    'README.txt': strToU8(
      `${engineName(b.build)}\n${revisionLabel(b.build.revisions[0])}\nFrom https://opensourcewrench.com/builds/${b.slug}\n\n` +
      `${[DISCLAIMER_TITLE.toUpperCase(), ...DISCLAIMER].join('\n\n')}\n\n` +
      'License: CC BY-SA 4.0. Use it for anything, give credit to OpenSourceWrench, and share your changes under the same license. The full text is in LICENSE.\n'),
    LICENSE: new Uint8Array(readFileSync('builds/LICENSE')),
    'build.json': json(b.build),
    'steps.json': json({ steps: b.steps }),
    'values.json': json(b.values),
    // localFile is a path on someone's own computer, so it's never published.
    'sources.json': json({ sources: b.sources.map(({ localFile: _private, ...s }) => s) }),
    'assets.json': json({ assets: b.assets }),
    ...(b.purchased && { 'purchased.json': json(b.purchased) }),
    ...Object.fromEntries(b.assets.map((a) => [`assets/${a.file}`, new Uint8Array(readFileSync(join(b.dir, 'assets', a.file)))])),
  };
  // A fixed date, so the same build always gives the same bytes.
  const [y, m, d] = (b.build.revisions.find((r) => r.date)?.date ?? '2026-01-01').split('-').map(Number);
  const named = Object.fromEntries(Object.entries(files).map(([name, data]) => [`${b.slug}/${name}`, data]));
  return zipSync(named, { level: 9, mtime: new Date(y, m - 1, d) });
}
