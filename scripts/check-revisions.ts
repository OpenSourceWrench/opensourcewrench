// npm run check:revisions compares every guide with its published revisions.
// With --published it also fails if a released guide has unreleased changes. Use that before publishing the site.
// A guide that has never been released can go on the site: every page of it says DRAFT and stays out of search.
import { changedProblems } from '../src/builds/revisions';
import { guides } from './guides';

const all = guides();
const problems = all.flatMap((g) => [
  ...changedProblems(g.now, g.published),
  ...(process.argv.includes('--published') && !g.now.revisions[0].date && g.now.revisions.some((r) => r.date) ? [`revision ${g.now.revisions[0].number} is a draft. Run npm run release first`] : []),
].map((p) => `${g.slug}: ${p}`));
if (problems.length) {
  console.error(problems.join('\n'));
  if (all.every((g) => g.published.length === 0)) console.error('\nThis copy has no revision tags. If you cloned it, run: git fetch --tags https://github.com/OpenSourceWrench/opensourcewrench.git');
  process.exit(1);
}
for (const g of all) console.log(`${g.slug}: revision ${g.now.revisions[0].number}${g.now.revisions[0].date ? '' : g.now.revisions.some((r) => r.date) ? ' (draft)' : ' (draft, never released: shown as DRAFT)'} OK`);
