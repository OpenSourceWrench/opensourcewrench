// Reads guides from disk and from git tags, for check-revisions.ts and release.ts.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { buildFolders } from '../src/builds/load';
import { tagName, type Snapshot } from '../src/builds/revisions';
import type { Asset, Build, Step, Values } from '../src/builds/schema';

export const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28 });
const bytes = (...args: string[]) => execFileSync('git', args, { maxBuffer: 1 << 28 });

/** The code that draws the diagrams isn't part of the guide. The diagrams are. Builds made from it aren't part of it either. */
export const inGuide = (path: string) => !path.startsWith('diagrams-src/') && !path.startsWith('built/');

function snapshot(paths: string[], read: (path: string) => Buffer): Snapshot {
  const json = <T>(file: string) => JSON.parse(read(file).toString('utf8')) as T;
  const build = json<Build>('build.json');
  const values = json<Values>('values.json');
  return {
    files: Object.fromEntries(paths.filter(inGuide).map((p) => [p, createHash('sha256').update(read(p)).digest('hex')])),
    revisions: build.revisions,
    ids: [
      ...json<{ steps: Step[] }>('steps.json').steps, ...build.sheet, ...values.torque, ...values.measurements, ...values.sealant,
    ].map((x) => x.id).concat(json<{ assets: Asset[] }>('assets.json').assets.flatMap((a) => ('number' in a && a.number ? [`Diagram ${a.number}`] : []))),
  };
}

export interface Guide { slug: string; dir: string; now: Snapshot; published: Snapshot[] }

export const guides = (): Guide[] => buildFolders().map((dir) => {
  const slug = basename(dir);
  const files = readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name).slice(dir.length + 1));
  const numbers = git('tag', '--list', `${slug}-r*`).split('\n').map((t) => t.slice(slug.length + 2)).filter((n) => /^\d+$/.test(n)).map(Number).sort((a, b) => a - b);
  return {
    slug, dir,
    now: snapshot(files, (p) => readFileSync(join(dir, p))),
    published: numbers.map((n) => {
      const tag = tagName(slug, n);
      const paths = git('ls-tree', '-r', '--name-only', '-z', `${tag}:${dir}`).split('\0').filter(Boolean);
      return snapshot(paths, (p) => bytes('show', `${tag}:${dir}/${p}`));
    }),
  };
});
