// Finds and links things inside one build. Nothing here looks at another build.
import { formatFinal, formatQuantity, formatStage, formatStages } from './format';
import { engineName } from './labels';
import { loadBuilds, loadProviders, type FullBuild, type FullBuilt } from './load';
import { CATEGORIES, type Asset, type Built, type CategoryId, type Photo, type Provider, type Source, type Step } from './schema';
import { parseText, type Token } from './text';

type Ref = Extract<Token, { type: 'ref' }>;
export interface Found { kind: 'torque' | 'measurement' | 'part' | 'sealant' | 'step'; label: string; href: string }

function* strings(v: unknown): Generator<string> {
  if (typeof v === 'string') yield v;
  else if (Array.isArray(v)) for (const x of v) yield* strings(x);
  else if (v && typeof v === 'object') for (const x of Object.values(v)) yield* strings(x);
}

export type CategoryView = ReturnType<BuildLookup['categories']>[number];

export class BuildLookup {
  readonly slug: string;
  constructor(readonly full: FullBuild) {
    this.slug = full.slug;
  }
  get build() { return this.full.build; }
  get name() { return engineName(this.build); }
  get values() { return this.full.values; }
  /** Never released: no revision has a date yet. Its numbers haven't been checked. */
  get draft() { return !this.build.revisions.some((r) => r.date); }

  url(path = '') { return `/builds/${this.slug}${path && `/${path}`}`; }
  torque(id: string) { return this.values.torque.find((t) => t.id === id); }
  measurement(id: string) { return this.values.measurements.find((m) => m.id === id); }
  sealant(id: string) { return this.values.sealant.find((s) => s.id === id); }
  step(id: string) { return this.full.steps.find((s) => s.id === id); }
  /** A source of the guide's, or of one of its builds. */
  source(id: string): Source | undefined { return this.allSources().find((s) => s.id === id); }
  allSources(): Source[] { return [...this.full.sources, ...this.builds().flatMap((b) => b.built.sources)]; }

  /** The builds made from this guide: the maintainer's first. */
  builds(): FullBuilt[] { return this.full.built; }
  builtUrl(id: string, path = '') { return this.url(`built/${id}${path && `/${path}`}`); }
  photoUrl(b: FullBuilt, p: Photo) { return this.builtUrl(b.id, `photos/${p.file}`); }
  /** A build's cover photo: the one it names, or its first. */
  builtCover(b: FullBuilt): Photo | undefined { return b.photos.find((p) => p.id === b.built.cover) ?? b.photos[0]; }
  /** The guide's newest revision, when it's newer than the one a build followed. */
  newerRevision(b: FullBuilt): number | undefined {
    const newest = this.build.revisions[0].number;
    return newest > b.built.guideRevision ? newest : undefined;
  }
  /** What each build did at a step, and its photos of it: only builds with something there. */
  fromBuilds(stepId: string): { build: FullBuilt; tweaks: Built['tweaks']; photos: Photo[] }[] {
    return this.builds()
      .map((build) => ({ build, tweaks: build.built.tweaks.filter((t) => t.step === stepId), photos: build.photos.filter((p) => p.step === stepId) }))
      .filter((x) => x.tweaks.length || x.photos.length);
  }
  asset(id: string): Asset | undefined { return this.full.assets.find((a) => a.id === id); }
  assetUrl(a: Asset) { return this.url(`assets/${a.file}`); }
  diagrams() { return this.full.assets.filter((a) => a.type === 'diagram').sort((a, b) => a.number! - b.number!); }
  diagramUrl(a: Asset) { return this.url(`diagrams#diagram-${a.number}`); }

  /** All of the categories, in build order. */
  categories() {
    const steps = (ids: string[] = []) => ids.map((id) => this.step(id)!);
    return CATEGORIES.map((c) => {
      const entry = this.build.categories[c.id];
      return { ...c, href: this.categoryUrl(c.id), skip: entry.skip, intro: entry.intro, assets: entry.assets ?? [], steps: steps(entry.steps), elsewhere: steps(entry.doneIn) };
    });
  }
  categoryUrl(id: CategoryId) { return this.url(CATEGORIES.find((c) => c.id === id)!.slug); }

  find(id: string): Found | undefined {
    const t = this.torque(id);
    if (t) return { kind: 'torque', label: t.fastener, href: this.url(`torque#${id}`) };
    const m = this.measurement(id);
    if (m) return { kind: 'measurement', label: m.check, href: this.url(`clearance#${id}`) };
    const s = this.sealant(id);
    if (s) return { kind: 'sealant', label: s.location, href: this.url(`sealant#${id}`) };
    const p = this.build.sheet.find((x) => x.id === id);
    if (p) return { kind: 'part', label: p.item, href: this.url(`parts#${id}`) };
    const step = this.step(id);
    if (step) return { kind: 'step', label: step.title, href: `${this.categoryUrl(id[0] as CategoryId)}#${id}` };
    return undefined;
  }

  /** A reference as the reader sees it. The checker has already proved it exists. */
  refText({ id, part }: Ref): string {
    const unit = this.build.conventions.torqueUnit;
    const t = this.torque(id);
    if (t) {
      const text = part === 'stages' ? formatStages(t, unit) : part ? formatStage(t, part.stage, unit)! : formatFinal(t);
      return `${text} (${id})`;
    }
    const m = this.measurement(id);
    if (m) return m.target ? `${formatQuantity(m.target)} (${id})` : m.status === 'from-your-parts' ? `${id}, from your parts` : `${id}, not checked`;
    const found = this.find(id);
    if (!found) throw new Error(`${this.slug}: {${id}} does not exist`);
    return found.kind === 'step' ? id : found.label;
  }

  /** Text with its references filled in and no markup. */
  plain(text: string): string {
    return parseText(text).map((t) => {
      switch (t.type) {
        case 'text': return t.text;
        case 'stop': return 'STOP';
        case 'url': return t.href;
        case 'ref': return this.refText(t);
        case 'diagram': return `Diagram ${this.asset(t.id)!.number}`;
        case 'src': return `[${this.source(t.id)!.title}${t.at ? `, ${t.at}` : ''}]`;
        case 'confirm': return `CONFIRM: ${t.text}`;
        case 'bad': throw new Error(`${this.slug}: ${t.raw} is not a reference`);
      }
    }).join('');
  }

  orderedSteps(): Step[] { return this.categories().flatMap((c) => c.steps); }

  citedBy(id: string): Step[] {
    return this.orderedSteps().filter((s) =>
      [s.torque, s.measurements, s.sealant].some((r) => r?.ids.includes(id)) ||
      [...strings(s)].some((text) => parseText(text).some((t) => t.type === 'ref' && t.id === id)));
  }

  /** How many times the guide and its builds point to a source, in their values, steps, parts, and tweaks. */
  sourceUses(id: string, withBuilds = true): number {
    const { sources: _, built, ...rest } = this.full;
    const text = JSON.stringify([rest, ...(withBuilds ? built : []).map((b) => [{ ...b.built, sources: [] }, b.photos])]);
    return text.split(`"id":"${id}"`).length - 1 + text.split(`{src:${id}`).length - 1;
  }

  /**
   * The sources, credited to who provided them: recommended first, then most cited. A source with no
   * provider and no link, such as the builder's own notes, credits no one, so it isn't listed. A source
   * on the web with no provider is an error: add the site to builds/providers.json.
   */
  providers(withBuilds = true): ProviderGroup[] {
    const all = providers();
    const host = (url?: string) => (url ? new URL(url).hostname.replace(/^www\./, '') : undefined);
    const groups = new Map<string, ProviderGroup>();
    for (const s of withBuilds ? this.allSources() : this.full.sources) {
      const h = host(s.url);
      const p = all.find((x) => h && x.hosts?.includes(h)) ?? all.find((x) => x.titles?.some((t) => s.title.startsWith(t)));
      if (!p) {
        if (s.url) throw new Error(`${this.slug}: source ${s.id} (${s.url}) has no provider. Add the site to builds/providers.json.`);
        continue;
      }
      if (!groups.has(p.id)) groups.set(p.id, { id: p.id, name: p.name, url: p.url, thanks: p.thanks, phone: p.phone, videos: p.videos, sources: [], uses: 0, types: [] });
      const g = groups.get(p.id)!;
      g.sources.push(s);
      g.uses += this.sourceUses(s.id, withBuilds);
      if (!g.types.includes(s.type)) g.types.push(s.type);
    }
    for (const p of all.filter((x) => x.recommendFor?.includes(this.slug))) {
      if (!groups.has(p.id)) groups.set(p.id, { id: p.id, name: p.name, url: p.url, thanks: p.thanks, phone: p.phone, videos: p.videos, sources: [], uses: 0, types: [] });
      groups.get(p.id)!.recommended = true;
    }
    return [...groups.values()].sort((a, b) =>
      Number(!!b.recommended) - Number(!!a.recommended) || b.uses - a.uses || a.name.localeCompare(b.name));
  }

  /** The reference pages this build has something to put on. */
  pages(): { path: string; title: string }[] {
    const { torque, measurements, sealant } = this.values;
    const all: [string, string, boolean][] = [
      ['basics', 'Firing order and setup', true],
      ['torque', 'Torque', torque.length > 0],
      ['clearance', 'Clearances', measurements.length > 0],
      ['sealant', 'Sealant and lube', sealant.length > 0],
      ['parts', 'Parts', this.build.sheet.length > 0 || !!this.full.purchased],
      ['diagrams', 'Diagrams', this.diagrams().length > 0],
      ['look-out-for', 'Look out for', !!this.build.notes?.length],
      ['sources', 'Sources', this.full.sources.length > 0],
    ];
    return all.filter(([, , has]) => has).map(([path, title]) => ({ path, title }));
  }
}

/** Released guides first, oldest first release first. Drafts after them. Ties go by name. */
function byRelease(a: BuildLookup, b: BuildLookup) {
  const first = (x: BuildLookup) => x.build.revisions.findLast((r) => r.date)?.date ?? '9999';
  return first(a).localeCompare(first(b)) || a.name.localeCompare(b.name);
}

export interface ProviderGroup { id: string; name: string; url?: string; thanks?: string; phone?: string; videos?: string; recommended?: boolean; sources: Source[]; uses: number; types: Source['type'][] }

let providerCache: Provider[] | undefined;
const providers = () => (providerCache && process.env.NODE_ENV !== 'development' ? providerCache : (providerCache = loadProviders()));

let cache: BuildLookup[] | undefined;
/** Every build. Read once in a production build, and every time while developing. */
export function allBuilds(): BuildLookup[] {
  if (!cache || process.env.NODE_ENV === 'development') cache = loadBuilds().map((b) => new BuildLookup(b)).sort(byRelease);
  return cache;
}
