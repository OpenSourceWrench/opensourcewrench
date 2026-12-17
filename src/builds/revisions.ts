// The rules for a guide's revisions: docs/design.md, section 3.9.
// A revision with a date is published and never changes. One without a date is a draft.
import type { Revision } from './schema';

/** A guide at one moment: a fingerprint for each file, its revisions, and the numbers it uses (C5, T8, diagram 12). */
export interface Snapshot { files: Record<string, string>; revisions: Revision[]; ids: string[] }

export const tagName = (slug: string, number: number) => `${slug}-r${number}`;

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const sorted = (files: Snapshot['files']) => Object.entries(files).sort(([a], [b]) => (a < b ? -1 : 1));

/** What's wrong with a guide, compared with its published revisions, oldest first. */
export function changedProblems(now: Snapshot, published: Snapshot[]): string[] {
  const out: string[] = [];
  const last = published.at(-1);
  const lastNumber = last?.revisions[0].number ?? 0;

  for (const r of now.revisions) if (r.date && r.number > lastNumber) out.push(`revision ${r.number} has a date but was never released. Take the date out. npm run release adds it`);
  if (!last) return out;

  for (const old of last.revisions) {
    const r = now.revisions.find((x) => x.number === old.number);
    if (!r || !same([r.date, r.changes], [old.date, old.changes])) out.push(`revision ${old.number} is published, so it can't change`);
  }
  if (same(sorted(now.files), sorted(last.files))) return out;

  const draft = now.revisions.find((r) => r.number === lastNumber + 1);
  if (!draft) return [...out, `changed since revision ${lastNumber}. Add revision ${lastNumber + 1} to the top of revisions in build.json, with no date, and say what changed`];

  const named = new Set(draft.changes.join(' ').match(/[A-Za-z]+ ?\d+/g) ?? []);
  for (const id of last.ids) if (!now.ids.includes(id) && !named.has(id)) out.push(`${id} is gone. Name it in the changes for revision ${draft.number}`);
  for (const id of now.ids) {
    if (last.ids.includes(id)) continue;
    const before = published.findLast((p) => p.ids.includes(id));
    if (before) out.push(`${id} was used in revision ${before.revisions[0].number} for something else. Use a new number`);
  }
  return out;
}

/** The guides `npm run release` publishes: the ones named, or with none named, every guide with a draft. */
export function draftsToRelease<G extends { slug: string; now: Pick<Snapshot, 'revisions'> }>(guides: G[], only: string[]): G[] {
  const isDraft = (g: G) => !g.now.revisions[0].date;
  if (!only.length) return guides.filter(isDraft);
  return only.map((slug) => {
    const g = guides.find((x) => x.slug === slug);
    if (!g) throw new Error(`There is no guide called ${slug}.`);
    if (!isDraft(g)) throw new Error(`${slug} has no draft to release.`);
    return g;
  });
}
