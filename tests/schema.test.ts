import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BuiltSchema, CATEGORIES, PhotosFileSchema, ValuesSchema } from '../src/builds/schema';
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

describe("a build's build.json", () => {
  const fixture = () => JSON.parse(readFileSync('tests/fixtures/valid/type4-guide/built/tester/build.json', 'utf8'));
  it('parses the made-up build', () => expect(BuiltSchema.safeParse(fixture()).success).toBe(true));
  it('needs a reason for a decision', () => {
    const b = fixture();
    delete b.values[0].reason;
    expect(BuiltSchema.safeParse(b).success).toBe(false);
  });
  it('takes only P ids from the guide, or X ids of its own', () => {
    const b = fixture();
    b.parts[0].id = 'Q1';
    expect(BuiltSchema.safeParse(b).success).toBe(false);
  });
  it('lists photos with a file, alt text, and maybe a step', () => {
    const p = JSON.parse(readFileSync('tests/fixtures/valid/type4-guide/built/tester/photos.json', 'utf8'));
    expect(PhotosFileSchema.safeParse(p).success).toBe(true);
    p.photos[0].file = 'oil-pump.png';
    expect(PhotosFileSchema.safeParse(p).success).toBe(false);
  });
  it('marks a rendering as a render, and takes no other kind', () => {
    const p = JSON.parse(readFileSync('tests/fixtures/valid/type4-guide/built/tester/photos.json', 'utf8'));
    expect(p.photos.find((x: { id: string }) => x.id === 'van').type).toBe('render');
    p.photos[1].type = 'video';
    expect(PhotosFileSchema.safeParse(p).success).toBe(false);
  });
  it('can say what the engine is installed in, in at least one paragraph', () => {
    const b = fixture();
    expect(b.installedIn.name).toBe('The van');
    b.installedIn.about = [];
    expect(BuiltSchema.safeParse(b).success).toBe(false);
  });
});

it('lets a value come from the reader\'s own parts', () => {
  const { confirm: _c, final: _f, ...rest } = t;
  expect(ok([{ ...rest, status: 'from-your-parts', fromYourParts: 'the cam maker\'s card' }])).toBe(true);
  expect(ok([], [{ ...m, status: 'from-your-parts', fromYourParts: 'the piston maker' }])).toBe(true);
  expect(ok([{ ...rest, status: 'from-your-parts' }])).toBe(false);
});
