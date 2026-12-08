import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { CATEGORIES, ValuesSchema } from '../src/builds/schema';
import { jsonSchema } from '../scripts/gen-schema';

const t = { id: 'T1', fastener: 'Rod nuts', final: { value: '24', unit: 'ft-lb' }, status: 'confirm', confirm: 'x' };
const m = { id: 'M1', check: 'End play' };
const ok = (torque: unknown[], measurements: unknown[] = []) =>
  ValuesSchema.safeParse({ torque, measurements, sealant: [] }).success;

it('lists the 12 categories', () =>
  expect(CATEGORIES.map((c) => `${c.id} ${c.name}`)).toEqual([
    'A Prep', 'B Bottom end', 'C Top end', 'D Cam and timing', 'E Lubrication', 'F Cooling',
    'G Fuel and intake', 'H Exhaust', 'I Belts and pulleys', 'J Ignition', 'K Electrical', 'L Wrap up',
  ]));

it('keeps decimals as strings and rejects unknown fields', () => {
  expect(ok([t])).toBe(true);
  expect(ok([{ ...t, final: { value: 24, unit: 'ft-lb' } }])).toBe(false);
  expect(ok([{ ...t, final: { value: '24 ', unit: 'ft-lb' } }])).toBe(false);
  expect(ok([{ ...t, extra: 1 }])).toBe(false);
});

it('needs a source on a sourced value', () => {
  const { confirm: _c, ...rest } = t;
  expect(ok([{ ...rest, status: 'sourced', sources: [] }])).toBe(false);
  expect(ok([{ ...rest, status: 'sourced', sources: [{ id: 'manual' }] }])).toBe(true);
});

it('allows torque then angle', () =>
  expect(ok([{ ...t, stages: [{ value: '30' }, { angle: '90' }], final: { text: '30 ft-lb, then 90 degrees' } }])).toBe(true));

it('not-checked is for measurements only', () => {
  expect(ok([{ ...t, confirm: undefined, status: 'not-checked', reason: 'x' }])).toBe(false);
  expect(ok([], [{ ...m, status: 'not-checked', reason: 'x' }])).toBe(true);
  expect(ok([], [{ ...m, status: 'confirm', confirm: 'x' }])).toBe(false);
});

it('build.schema.json is up to date', () =>
  expect(JSON.parse(readFileSync('builds/build.schema.json', 'utf8'))).toEqual(jsonSchema()));
