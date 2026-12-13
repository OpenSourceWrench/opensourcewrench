import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { loadBuilds } from '../src/builds/load';
import { BuildLookup } from '../src/builds/lookup';

const BUILD = 'builds/isuzu-c240';
const b = new BuildLookup(loadBuilds('builds').find((x) => x.slug === 'isuzu-c240')!);
const ids = (letter: string, n: number) => Array.from({ length: n }, (_x, i) => `${letter}${i + 1}`);
const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : e.name.endsWith('.json') ? [join(dir, e.name)] : []));
const steps = () => b.orderedSteps().map((s) => s.id);
const m = (id: string) => b.values.measurements.find((x) => x.id === id)!;
const t = (id: string) => b.values.torque.find((x) => x.id === id)!;

it('has every step, value, and part, in order', () => {
  expect(steps()).toEqual([
    ...ids('A', 8), ...ids('B', 13), ...ids('C', 5), ...ids('D', 3), 'E1', ...ids('F', 2), ...ids('G', 4), 'H1', 'I1', ...ids('K', 2), ...ids('L', 4),
  ]);
  expect(b.values.torque.map((x) => x.id)).toEqual(ids('T', 29));
  expect(b.values.measurements.map((x) => x.id)).toEqual(ids('M', 67));
  expect(b.values.sealant.map((x) => x.id)).toEqual(ids('S', 3));
  expect(b.build.sheet.map((p) => p.id)).toEqual(ids('P', 24));
});

it('is a draft guide for the four-cylinder C240, with ignition skipped', () => {
  expect(b.build.revisions).toHaveLength(1);
  expect(b.build.revisions[0].date).toBeUndefined();
  expect(b.build.engine).toMatchObject({ manufacturer: 'Isuzu', name: 'C240', family: 'isuzu-c240', displacementCc: 2369, cylinders: 4 });
  expect(b.build.summary).toMatch(/86 x 102 mm/);
  expect(b.build.conventions.firingOrder).toBe('1-3-4-2');
  expect(b.build.categories.J.skip).toMatch(/diesel/);
  expect(readdirSync(BUILD)).not.toContain('stub.json');
});

it('cites only sources for this engine, and backs every sourced value with a page', () => {
  expect(b.full.sources.map((s) => s.id)).toEqual(['army-tm', 'pisces-manual']);
  for (const s of b.full.sources) expect(s.appliesTo, s.id).toEqual(['isuzu-c240']);
  for (const v of [...b.values.torque, ...b.values.measurements]) {
    if (v.status !== 'sourced') continue;
    expect(v.sources.length, v.id).toBeGreaterThan(0);
    for (const s of v.sources) expect(s.at, `${v.id} ${s.id}`).toMatch(/^p\.\d/);
  }
});

it('takes the fuel, oil, and cooling figures from the Pisces 60, not the generator engine', () => {
  expect(m('M65').target).toEqual({ text: '14 degrees, at 1000 rpm' });
  expect(m('M59').target).toEqual({ text: '5.8 US quarts (5.5 liters)' });
  expect(m('M67').target).toEqual({ text: '1.8 ohms each' });
  for (const id of ['M59', 'M61', 'M62', 'M65', 'M67']) {
    const v = m(id);
    expect(v.status === 'sourced' && v.sources.every((s) => s.id === 'pisces-manual'), id).toBe(true);
  }
  expect(m('M22').target).toEqual({ value: '0.45', unit: 'mm' });
  expect(t('T2').final).toEqual({ value: '123', unit: 'ft-lb' });
  expect(t('T1').stages!.map((s) => ('value' in s ? s.value : s.angle))).toEqual(['47', '58']);
  expect(JSON.stringify(b.full.steps)).not.toMatch(/18 degrees/);
});

it('says what to check for every value it could not settle', () => {
  const open = [...b.values.torque, ...b.values.measurements].filter((v) => v.status === 'confirm').map((v) => v.id);
  expect(open).toEqual(['T1', 'T3', 'T4', 'T5', 'T7', 'T13', 'T14', 'T23', 'M5', 'M28', 'M30', 'M31', 'M32', 'M40', 'M46', 'M47']);
  for (const v of [...b.values.torque, ...b.values.measurements]) if (v.status === 'confirm') expect(v.confirm.length, v.id).toBeGreaterThan(40);
});

it('points each setting in the reference to a step that uses it', () => {
  for (const s of b.build.conventions.setup!) {
    const step = b.step(/See \{([A-Z]\d+)\}/.exec(s.text)![1])!;
    const inStep = JSON.stringify(step);
    for (const [, id] of s.text.matchAll(/\{([TM]\d+)\}/g)) expect(inStep, `${s.label}: ${id}`).toContain(`{${id}}`);
  }
});

it('follows the TM order: pump on before the front cover, timing after, and the head on before the rockers', () => {
  const order = steps();
  const before = (a: string, z: string) => expect(order.indexOf(a), `${a} before ${z}`).toBeLessThan(order.indexOf(z));
  before('B2', 'B5');
  before('B5', 'B8');
  before('B10', 'B11');
  before('B12', 'B13');
  before('C4', 'C5');
  before('D1', 'D2');
  before('D2', 'G1');
  expect(b.step('D1')!.procedure.join(' ')).toMatch(/Jumping ahead/);
  expect(b.build.categories.G.doneIn).toContain('D1');
  expect(b.build.categories.D.doneIn).toEqual(['B2', 'B9']);
  expect(b.build.categories.E.doneIn).toEqual(['B10', 'B13']);
});

it("has the maintainer's build, keeps its parts out of the recipe, and never names the boat", () => {
  const mb = b.builds().find((x) => x.id === 'maintainer')!;
  expect(mb.built.label).toBe("The maintainer's build");
  expect(mb.built.guideRevision).toBe(1);
  expect(mb.built.summary).toMatch(/Pisces 60/);
  const spec = (id: string) => mb.built.parts.find((p) => p.id === id)!.spec;
  expect(spec('P19')).toContain('Racor 2010');
  expect(spec('P15')).toContain('Baldwin P174');
  expect(mb.built.parts.map((p) => p.id)).toContain('X1');
  expect(mb.built.sources.map((s) => s.id)).toEqual(['maintainer-notes']);
  expect(JSON.stringify([b.full.steps, b.values, b.build])).not.toMatch(/Racor|Baldwin|515600|8941145150|Delco/);
  for (const f of files(BUILD)) {
    expect(readFileSync(f, 'utf8'), f).not.toMatch(/Holly|Lynn|Outer Reef|800-344/i);
    expect(readFileSync(f, 'utf8'), f).not.toMatch(/\bHIN\b/);
  }
});

it('has no prices anywhere in the guide or its build', () => {
  for (const f of files(BUILD)) expect(readFileSync(f, 'utf8'), f).not.toMatch(/\$\s?\d|\bUSD\b|£\d|€\d/);
});
