import { expect, it } from 'vitest';
import { loadBuilds } from '../src/builds/load';
import { BuildLookup } from '../src/builds/lookup';
import type { Token } from '../src/builds/text';

const all = loadBuilds('tests/fixtures/valid').map((b) => new BuildLookup(b));
const get = (slug: string) => all.find((b) => b.slug === slug)!;
const ref = (id: string, part?: 'stages' | { stage: number }) => ({ type: 'ref', id, part }) as Extract<Token, { type: 'ref' }>;

it('each build gives its own T1', () => {
  expect(get('type4-guide').refText(ref('T1'))).toBe('111 ft-lb (T1)');
  expect(get('marine-engine').refText(ref('T1'))).toBe('222 ft-lb, then 90 degrees (T1)');
  expect(get('marine-engine').refText(ref('T1', 'stages'))).toBe('222 ft-lb, then 90° (T1)');
  expect(get('twin-engine').refText(ref('T1'))).toBe('333 Nm (T1)');
});
it('links inside the build', () => {
  const b = get('type4-guide');
  expect(b.find('T2')?.href).toBe('/builds/type4-guide/torque#T2');
  expect(b.find('C2')?.href).toBe('/builds/type4-guide/top-end#C2');
  expect(b.refText(ref('T2', { stage: 1 }))).toBe('11 ft-lb (T2)');
  expect(b.refText(ref('P1'))).toBe('Case');
});
it('finds the steps that use a value, in text or in a list', () => {
  const b = get('type4-guide');
  expect(b.citedBy('T2').map((s) => s.id)).toEqual(['C2']);
  expect(b.citedBy('S1').map((s) => s.id)).toEqual(['B1']);
  expect(b.citedBy('M1').map((s) => s.id)).toEqual(['B1']);
});
it('leaves out pages with nothing on them', () => {
  expect(get('twin-engine').pages().map((p) => p.path)).toEqual(['basics', 'torque', 'clearance', 'sealant', 'parts', 'sources']);
  expect(get('type4-guide').pages().map((p) => p.path)).toEqual(['basics', 'torque', 'clearance', 'sealant', 'parts', 'diagrams', 'look-out-for', 'sources']);
});
it('gives every build the same categories, in build order', () => {
  for (const b of all) expect(b.categories().map((c) => c.id).join('')).toBe('ABCDEFGHIJKL');
  const c = get('type4-guide').categories();
  expect(c[3]).toMatchObject({ name: 'Cam and timing', steps: [], elsewhere: [{ id: 'B1' }] });
  expect(c[9].skip).toContain('Diesel');
  expect(get('type4-guide').orderedSteps().map((s) => s.id)).toEqual(['A1', 'B1', 'C1', 'C2']);
});

it('finds the builds made from a guide, and what they did at a step', () => {
  const b = get('type4-guide');
  expect(b.builds().map((x) => x.id)).toEqual(['tester']);
  expect(b.builtUrl('tester')).toBe('/builds/type4-guide/built/tester');
  expect(b.photoUrl(b.builds()[0], b.builds()[0].photos[0])).toBe('/builds/type4-guide/built/tester/photos/oil-pump.jpg');
  expect(b.fromBuilds('C2').map((x) => [x.build.id, x.tweaks.length, x.photos.length])).toEqual([['tester', 1, 1]]);
  expect(b.fromBuilds('C1')).toEqual([]);
  expect(b.source('fake-gasket')?.title).toBe('Example Forum: a made-up gasket kit');
  expect(get('twin-engine').builds()).toEqual([]);
});
it('says when a build followed an older revision of its guide', () => {
  const full = structuredClone(get('type4-guide').full);
  const b = new BuildLookup(full);
  expect(b.newerRevision(b.builds()[0])).toBeUndefined();
  full.build.revisions.unshift({ number: 2, changes: ['x'] });
  expect(b.newerRevision(b.builds()[0])).toBe(2);
});
