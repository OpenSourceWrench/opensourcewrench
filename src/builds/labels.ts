// Words the site puts together from a build's data.
import type { Build, Revision, Source } from './schema';

export const SOURCE_TYPE: Record<Source['type'], string> = {
  manual: 'Manual', 'parts-list': 'Parts list', 'part-maker': 'Part maker', vendor: 'Parts seller', video: 'Video', forum: 'Forum', builder: 'Builder',
};

/** Every build is named by who made the engine and which engine it is. */
export const engineName = (b: { engine: Pick<Build['engine'], 'manufacturer' | 'name'> }) => `${b.engine.manufacturer}: ${b.engine.name}`;

/** The same name the way people search for it: "Maker Engine", without the colon. */
export const searchName = (b: { engine: Pick<Build['engine'], 'manufacturer' | 'name'> }) => `${b.engine.manufacturer} ${b.engine.name}`;

/** "2026-12-07" to "December 7, 2026". */
export const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/** "Revision 1, December 8, 2026" or "Revision 2 (draft)". */
export const revisionLabel = (r: Revision) => `Revision ${r.number}${r.date ? `, ${longDate(r.date)}` : ' (draft)'}`;
