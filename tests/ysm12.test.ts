import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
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
  expect(b.values.torque.map((t) => t.id)).toEqual(ids('T', 10));
  expect(b.values.measurements.map((m) => m.id)).toEqual(ids('M', 37));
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
});

it('says what to check for every value it could not settle', () => {
  const open = [...b.values.torque, ...b.values.measurements].filter((v) => v.status === 'confirm').map((v) => v.id);
  expect(open).toEqual(['T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'M2', 'M3', 'M5', 'M6', 'M7', 'M11', 'M13', 'M14', 'M15', 'M18', 'M19', 'M24', 'M29', 'M36', 'M37']);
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
