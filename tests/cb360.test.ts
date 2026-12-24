import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { NOT_TO_SCALE } from '../builds/honda-cb360/diagrams-src/kit';
import { renderDiagrams } from '../scripts/gen-diagrams';
import { loadBuilds } from '../src/builds/load';
import { BuildLookup } from '../src/builds/lookup';

const BUILD = 'builds/honda-cb360';
const DIR = join(BUILD, 'assets/diagrams');
const b = new BuildLookup(loadBuilds('builds').find((x) => x.slug === 'honda-cb360')!);
const ids = (letter: string, n: number) => Array.from({ length: n }, (_x, i) => `${letter}${i + 1}`);
const files = readdirSync(DIR).map((f) => f.replace('.svg', ''));
const svg = (id: string) => readFileSync(join(DIR, `${id}.svg`), 'utf8');
const decode = (s: string) => s.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const drawnText = (s: string) =>
  [...s.replace(/<title>.*?<\/title>/s, '').matchAll(/<(?:text|tspan)[^>]*>([^<]+)</g)].map((m) => decode(m[1]).trim()).filter(Boolean);

it('has every step, value, part and diagram, in order', () => {
  expect(b.orderedSteps()).toHaveLength(39);
  expect(b.values.torque.map((t) => t.id)).toEqual(ids('T', 19));
  expect(b.values.measurements.map((m) => m.id)).toEqual(ids('M', 57));
  expect(b.values.sealant.map((s) => s.id)).toEqual(ids('S', 4));
  expect(b.build.sheet.map((p) => p.id)).toEqual(ids('P', 18));
  expect(b.diagrams().map((d) => d.number)).toEqual(Array.from({ length: 11 }, (_x, i) => i + 1));
});

it('cites only sources for this engine', () => {
  for (const s of b.full.sources) expect(s.appliesTo, s.id).toEqual(['honda-cb360']);
});

it('names the engine numbers the guide depends on', () => {
  const a1 = b.step('A1')!.procedure.join(' ');
  for (const n of ['CB360E-2222613', 'CB360E-2031164', 'CB360E-2002566']) expect(a1).toContain(n);
});

it('gives the same settings in the reference as in the steps', () => {
  const numbers = (s: string) => b.plain(s).replace(/\[[^\]]*\]/g, '').replace(/\b[A-Z]\d+\b/g, '').match(/\d*\.?\d+(?:,\d{3})*/g) ?? [];
  for (const s of b.build.conventions.setup!) {
    const step = b.step(/See \{([A-Z]\d+)\}/.exec(s.text)![1])!;
    const inStep = numbers([...step.procedure].join(' '));
    for (const n of numbers(s.text)) expect(inStep, `${s.label}: ${n}`).toContain(n);
  }
});

it('the diagram files match the drawing code (run npm run gen:diagrams)', async () => {
  const drawn = await renderDiagrams(BUILD);
  expect(Object.keys(drawn)).toHaveLength(11);
  expect([...files].sort()).toEqual(Object.keys(drawn).sort());
  for (const id of files) expect(svg(id) === drawn[id], id).toBe(true);
});

it.each(files)('%s stands on its own', (id) => {
  const s = svg(id);
  expect(drawnText(s)).toContain(NOT_TO_SCALE);
  expect(s).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" [^>]*role="img"/);
  expect(s).toMatch(/<title>[^<]+<\/title>/);
  expect(s).toContain('<style>');
});

it("every diagram label is in the build's own text", () => {
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ');
  const flat = (v: unknown): string => (typeof v === 'string' ? b.plain(v) : v && typeof v === 'object' ? Object.values(v).map(flat).join(' ') : '');
  const text = norm(flat([b.build, b.full.steps, b.values, b.full.assets]));
  const missing = files.flatMap((id) => drawnText(svg(id)).filter((t) => t !== NOT_TO_SCALE && !text.includes(norm(t))).map((t) => `${id}: ${t}`));
  expect(missing).toEqual([]);
});

it('shows each diagram in one place, because the printable version holds every step', () => {
  const shown = [...b.categories().flatMap((c) => c.assets), ...b.orderedSteps().flatMap((s) => s.assets ?? [])];
  expect(shown.filter((x, i) => shown.indexOf(x) !== i)).toEqual([]);
});

it("has the maintainer's build, with its Mikuni carburetors, and keeps them out of the recipe", () => {
  const m = b.builds().find((x) => x.id === 'maintainer')!;
  expect(m.built.label).toBe("The maintainer's build");
  expect(m.built.guideRevision).toBe(3);
  // The guide has moved on since: revision 4 redraws the diagrams.
  expect(b.newerRevision(m)).toBe(4);
  expect(m.built.summary).toMatch(/1976.*CB360T.*CB360E-2222613 or later/);
  const g1 = m.built.tweaks.find((t) => t.step === 'G1')!;
  expect(g1.text).toMatch(/Dime City Cycles Mikuni VM30/);
  expect(g1.text).toContain('{src:dcc-mikuni-vm30}');
  expect(m.built.parts.find((p) => p.id === 'X1')!.spec).toMatch(/Mikuni VM30/);
  expect(m.built.sources.map((s) => s.id)).toEqual(['dcc-mikuni-vm30', 'ricks-charging-kit', 'charlies-place-cb360', 'charlies-place-cl360', 'ricks-99-101']);
  for (const id of ['dcc-mikuni-vm30', 'ricks-charging-kit']) expect(b.full.sources.map((s) => s.id)).not.toContain(id);
  expect(m.built.parts.find((p) => p.id === 'X2')!.spec).toContain("Charlie's Place electronic ignition");
  expect(m.built.parts.find((p) => p.id === 'X3')!.spec).toContain('charging kit 99-101');
  expect(m.built.tweaks.find((t) => t.step === 'B8')!.text).toContain('The generator rotor is stock.');
  expect(m.built.parts.filter((p) => ['X4', 'X5', 'X6'].includes(p.id)).map((p) => ('item' in p ? p.item : ''))).toEqual(['Exhaust', 'Lights', 'Fuse box']);
  expect(m.built.tweaks.find((t) => t.step === 'J1')!.text).toContain("The points steps, J1 to J3, don't apply");
  expect(JSON.stringify(b.full.steps)).not.toMatch(/Charlie's Place|Rick's/);
  expect(b.build.summary).toMatch(/CB360E-2222613 or later/);
  expect(b.build.summary).not.toMatch(/Mikuni/);
  expect('thisBuild' in b.build).toBe(false);
});
