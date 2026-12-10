import { expect, it } from 'vitest';
import { engineName, longDate, searchName } from '../src/builds/labels';

it('names an engine for search without the colon', () => {
  expect(searchName({ engine: { manufacturer: 'VW', name: 'Air Cooled 1776' } })).toBe('VW Air Cooled 1776');
});
import { loadBuilds } from '../src/builds/load';
import { BuildSchema } from '../src/builds/schema';

it('writes dates out, without moving them a day', () => expect(longDate('2026-12-07')).toBe('December 7, 2026'));

it('names every build by manufacturer and engine, and needs both', () => {
  const { build } = loadBuilds('builds').find((x) => x.slug === 'vw-air-cooled-1776')!;
  expect(engineName(build)).toBe('VW: Air Cooled 1776');
  expect(BuildSchema.safeParse(build).success).toBe(true);
  for (const k of ['manufacturer', 'name'] as const) expect(BuildSchema.safeParse({ ...build, engine: { ...build.engine, [k]: undefined } }).success, k).toBe(false);
});
