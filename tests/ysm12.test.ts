import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { LOW_PRESSURE_CHECKS } from '../builds/yanmar-ysm12/diagrams-src/oil';
import { NOT_TO_SCALE } from '../builds/yanmar-ysm12/diagrams-src/kit';
import { renderDiagrams } from '../scripts/gen-diagrams';
import { loadBuilds } from '../src/builds/load';
import { BuildLookup } from '../src/builds/lookup';

const BUILD = 'builds/yanmar-ysm12';
const b = new BuildLookup(loadBuilds('builds').find((x) => x.slug === 'yanmar-ysm12')!);
const ids = (letter: string, n: number) => Array.from({ length: n }, (_x, i) => `${letter}${i + 1}`);
const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : e.name.endsWith('.json') ? [join(dir, e.name)] : []));

it('has every step, value, and part, in order', () => {
  expect(b.orderedSteps().map((s) => s.id)).toEqual([
    ...ids('A', 6), ...ids('B', 4), ...ids('C', 9), ...ids('D', 3), ...ids('E', 2), ...ids('F', 2), ...ids('G', 4), 'H1', 'I1', 'K1', ...ids('L', 3),
  ]);
  expect(b.values.torque.map((t) => t.id)).toEqual(ids('T', 11));
  expect(b.values.measurements.map((m) => m.id)).toEqual(ids('M', 42));
  expect(b.values.sealant.map((s) => s.id)).toEqual(ids('S', 4));
  expect(b.build.sheet.map((p) => p.id)).toEqual(ids('P', 22));
});

it('is a draft guide for the one-cylinder YSM12, with ignition skipped', () => {
  expect(b.build.revisions).toHaveLength(1);
  expect(b.build.revisions[0].date).toBeUndefined();
  expect(b.build.engine).toMatchObject({ manufacturer: 'Yanmar', name: 'YSM12', family: 'yanmar-ysm12', displacementCc: 510, cylinders: 1 });
  expect(b.build.summary).toMatch(/85 x 90 mm/);
  expect(b.build.categories.J.skip).toMatch(/diesel/);
  expect(readdirSync(BUILD)).not.toContain('stub.json');
});

it('cites only sources for this engine, and backs every sourced value with the manual and a page', () => {
  for (const s of b.full.sources) expect(s.appliesTo, s.id).toEqual(['yanmar-ysm12']);
  for (const v of [...b.values.torque, ...b.values.measurements]) {
    if (v.status !== 'sourced') continue;
    expect(v.sources.some((s) => s.id === 'yanmar-service-manual' && s.at), v.id).toBe(true);
  }
});

it('uses the YSM12 figures, not the YSM8 ones printed beside them', () => {
  const final = (id: string) => b.values.torque.find((t) => t.id === id)!.final;
  expect(final('T2')).toEqual({ value: '98.37', unit: 'ft-lb' });
  expect(final('T3')).toEqual({ value: '39.8', unit: 'ft-lb' });
  const m = (id: string) => b.values.measurements.find((x) => x.id === id)!;
  expect(m('M4').target).toEqual({ range: ['0.05', '0.14'], unit: 'mm' });
  expect(m('M26').target).toEqual({ range: ['1.10', '1.50'], unit: 'mm' });
  expect(m('M28').target).toEqual({ value: '0.20', unit: 'mm' });
  expect(m('M21').target).toEqual({ value: '10', unit: 'mm' });
  expect(m('M15').target).toEqual({ range: ['0.114', '0.294'], unit: 'mm' });
  expect(m('M11').target).toEqual({ range: ['0.027', '0.090'], unit: 'mm' });
  expect(m('M5').target).toEqual({ range: ['84.855', '84.885'], unit: 'mm' });
  expect(m('M19').target).toEqual({ value: '1.15', unit: 'mm' });
  expect(m('M24').target).toEqual({ value: '40', unit: 'mm' });
  expect(m('M29').target).toEqual({ text: 'Intake and exhaust cam 34.5 mm; fuel cam 60 mm' });
  expect(final('T10')).toEqual({ value: '72.36', unit: 'ft-lb' });
  expect(final('T11')).toEqual({ range: ['50.65', '57.89'], unit: 'ft-lb' });
});

it('says what to check for every value it could not settle', () => {
  const open = [...b.values.torque, ...b.values.measurements].filter((v) => v.status === 'confirm').map((v) => v.id);
  expect(open).toEqual(['T5', 'T7', 'T8', 'T9']);
  for (const v of [...b.values.torque, ...b.values.measurements]) if (v.status === 'confirm') expect(v.confirm.length, v.id).toBeGreaterThan(40);
});

it('points each setting in the reference to a step that uses it', () => {
  for (const s of b.build.conventions.setup!) {
    const step = b.step(/See \{([A-Z]\d+)\}/.exec(s.text)![1])!;
    const inStep = JSON.stringify(step);
    for (const [, id] of s.text.matchAll(/\{([TM]\d+)\}/g)) expect(inStep, `${s.label}: ${id}`).toContain(`{${id}}`);
  }
});

it('puts the fuel cam on before the injection timing, and the liner in before the piston', () => {
  const order = b.orderedSteps().map((s) => s.id);
  expect(order.indexOf('D1')).toBeLessThan(order.indexOf('G3'));
  expect(order.indexOf('C1')).toBeLessThan(order.indexOf('C4'));
  expect(b.step('D1')!.procedure.join(' ')).toContain('"0"');
});

it("has the maintainer's build, with its Toad Marine parts, and keeps them out of the recipe", () => {
  const m = b.builds().find((x) => x.id === 'maintainer')!;
  expect(m.built.label).toBe("The maintainer's build");
  expect(m.built.guideRevision).toBe(1);
  expect(m.built.summary).toMatch(/YSM12-R/);
  expect(m.built.summary).toContain('{src:toad-marine}');
  const spec = (id: string) => m.built.parts.find((p) => p.id === id)!.spec;
  expect(spec('P2')).toContain('704500-01900');
  expect(spec('P3')).toContain('704571-22720');
  expect(spec('P11')).toContain('704571-53100');
  expect(m.built.sources.map((s) => s.id)).toEqual(['toad-marine', 'maintainer-notes']);
  expect(JSON.stringify([b.full.steps, b.values, b.build])).not.toMatch(/Toad|704500-01900|704571-22720/);
});

it('has no prices anywhere in the guide or its build', () => {
  for (const f of files(BUILD)) expect(readFileSync(f, 'utf8'), f).not.toMatch(/\$\s?\d|\bUSD\b|£\d|€\d/);
});

const DIR = join(BUILD, 'assets/diagrams');
const diagramFiles = readdirSync(DIR).map((f) => f.replace('.svg', ''));
const svg = (id: string) => readFileSync(join(DIR, `${id}.svg`), 'utf8');
const decode = (s: string) => s.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const drawnText = (s: string) =>
  [...s.replace(/<title>.*?<\/title>/s, '').matchAll(/<(?:text|tspan)[^>]*>([^<]+)</g)].map((m) => decode(m[1]).trim()).filter(Boolean);
const value = (id: string) => [...b.values.torque, ...b.values.measurements].find((v) => v.id === id)!;
const at = (id: string) => {
  const v = value(id);
  return ('sources' in v ? (v.sources ?? []) : []).map((s) => s.at);
};

it('takes the oil pressure and the pump clearances from the lubrication chapter', () => {
  const m = (id: string) => b.values.measurements.find((x) => x.id === id)!;
  expect(m('M36').target).toEqual({ text: '2.5 to 3.5 kg/cm² (35.56 to 49.78 psi)' });
  expect(at('M36')).toEqual(expect.arrayContaining(['p.6-3', 'p.6-7']));
  expect([m('M38').target, m('M38').limit]).toEqual([{ range: ['0.050', '0.105'], unit: 'mm' }, { value: '0.15', unit: 'mm' }]);
  expect([m('M39').target, m('M39').limit]).toEqual([{ range: ['0.050', '0.105'], unit: 'mm' }, { value: '0.15', unit: 'mm' }]);
  expect([m('M40').target, m('M40').limit]).toEqual([{ range: ['0.06', '0.10'], unit: 'mm' }, { value: '0.13', unit: 'mm' }]);
  expect([m('M41').target, m('M41').limit]).toEqual([{ range: ['0.12', '0.161'], unit: 'mm' }, { value: '0.35', unit: 'mm' }]);
  expect(m('M42').target).toEqual({ text: '0.2 ± 0.1 kg/cm² (1.422 to 4.266 psi)' });
  expect(at('M42')).toEqual(['p.11-22', 'p.6-2']);
  expect(m('M37').target).toEqual({ text: 'Crankcase 3.0 liters total, 1.0 liter effective. Clutch case 0.7 liter total, 0.2 effective.' });
  expect(at('M37')).toContain('p.13-7');
});

it('converts the flywheel nut from the kg figure, and says so', () => {
  const t = b.values.torque.find((x) => x.id === 'T6')!;
  expect(t.final).toEqual({ value: '253', about: true, unit: 'ft-lb' });
  expect(t.notes).toContain('35 kg-m');
  expect(at('T6')).toEqual(['p.14-16', 'p.14-21']);
  expect(b.build.conventions.threads).toContain('1 kg-m is 7.233 ft-lb');
});

it('numbers the pump checks in E1 as the diagram does', () => {
  const e1 = b.step('E1')!;
  expect(e1.measurements!.ids).toEqual(['M38', 'M39', 'M40', 'M41']);
  expect(e1.assets).toEqual(['oil-pump-checks']);
  const text = e1.procedure.join(' ');
  for (const [n, id] of [['1 in the diagram', 'M38'], ['2', 'M39'], ['3', 'M40'], ['4', 'M41']]) expect(text).toContain(`(${n}, {${id}})`);
  expect(drawnText(svg('oil-pump-checks'))).toEqual(expect.arrayContaining(['1', '2', '3', '4']));
});

it('lists the low oil pressure checks in the same order as its flow chart', () => {
  const note = b.build.notes!.find((n) => n.id === 'low-oil-pressure')!;
  const items = note.groups[0].items.map((t) => t.toLowerCase());
  expect(items[0]).toMatch(/^check the oil level on the dipstick/);
  expect(items[1]).toMatch(/^measure the pressure with a test gauge/);
  expect(items.slice(2).map((t, i) => t.startsWith(LOW_PRESSURE_CHECKS[i]))).toEqual(LOW_PRESSURE_CHECKS.map(() => true));
  expect(b.build.notes!.find((n) => n.id === 'common-mistakes')!.groups.map((g) => g.heading)).not.toContain('Oil pressure');
});

it('the diagram files match the drawing code (run npm run gen:diagrams)', async () => {
  const drawn = await renderDiagrams(BUILD);
  expect(Object.keys(drawn)).toEqual(['oil-path', 'low-oil-pressure', 'oil-pump-checks', 'oil-regulator']);
  expect([...diagramFiles].sort()).toEqual(Object.keys(drawn).sort());
  for (const id of diagramFiles) expect(svg(id) === drawn[id], id).toBe(true);
  expect(b.diagrams().map((d) => d.id)).toEqual(Object.keys(drawn));
});

it.each(diagramFiles)('%s stands on its own', (id) => {
  const s = svg(id);
  expect(drawnText(s)).toContain(NOT_TO_SCALE);
  expect(s).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" [^>]*role="img"/);
  expect(s).toMatch(/<title>[^<]+<\/title>/);
  expect(s).toContain('<style>');
});

it("every diagram label is in the guide's own text", () => {
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ');
  const flat = (v: unknown): string => (typeof v === 'string' ? b.plain(v) : v && typeof v === 'object' ? Object.values(v).map(flat).join(' ') : '');
  const text = norm(flat([b.build, b.full.steps, b.values, b.full.assets]));
  const missing = diagramFiles.flatMap((id) => drawnText(svg(id)).filter((t) => t !== NOT_TO_SCALE && !text.includes(norm(t))).map((t) => `${id}: ${t}`));
  expect(missing).toEqual([]);
});

it('shows each diagram in one place, because the printable version holds every step', () => {
  const shown = [...b.categories().flatMap((c) => c.assets), ...b.orderedSteps().flatMap((s) => s.assets ?? [])];
  expect(shown.filter((x, i) => shown.indexOf(x) !== i)).toEqual([]);
  expect([...shown].sort()).toEqual([...diagramFiles].sort());
});
