// npm run release publishes every draft revision: it adds today's date, commits that, and tags it.
// npm run release -- <slug> ... publishes only the guides named.
// It doesn't push.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { changedProblems, draftsToRelease, tagName } from '../src/builds/revisions';
import type { Build } from '../src/builds/schema';
import { git, guides } from './guides';

const stop = (message: string): never => { console.error(message); process.exit(1); };
const all = guides();
const problems = all.flatMap((g) => changedProblems(g.now, g.published).map((p) => `${g.slug}: ${p}`));
if (problems.length) stop(problems.join('\n'));
if (git('status', '--porcelain').trim()) stop('Commit your changes first.');

let drafts: typeof all = [];
try {
  drafts = draftsToRelease(all, process.argv.slice(2));
} catch (e) {
  stop((e as Error).message);
}
if (!drafts.length) stop('There are no drafts to release.');
const now = new Date();
const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
const tags = drafts.map((g) => {
  const file = join(g.dir, 'build.json');
  const build = JSON.parse(readFileSync(file, 'utf8')) as Build;
  const [{ number, changes }, ...older] = build.revisions;
  writeFileSync(file, JSON.stringify({ ...build, revisions: [{ number, date, changes }, ...older] }, null, 2) + '\n');
  git('add', file);
  return { tag: tagName(g.slug, number), changes };
});
git('commit', '-q', '-m', `Release ${tags.map((t) => t.tag).join(', ')}`);
for (const { tag, changes } of tags) git('tag', '-a', tag, '-m', changes.join('\n'));
console.log(`Released ${tags.map((t) => t.tag).join(', ')}. To share it: git push origin main ${tags.map((t) => t.tag).join(' ')}`);
