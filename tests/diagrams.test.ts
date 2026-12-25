import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BEARING_TYPE, NOT_TO_SCALE } from '../builds/vw-air-cooled-1776/diagrams-src/kit';
import { CRANK_FRONT_ORDER, NOSE_FROM_PULLEY_END } from '../builds/vw-air-cooled-1776/diagrams-src/phaseA';
import { renderDiagrams } from '../scripts/gen-diagrams';
import { formatQuantity } from '../src/builds/format';
import { loadBuilds } from '../src/builds/load';
import { BuildLookup } from '../src/builds/lookup';

const BUILD = 'builds/vw-air-cooled-1776';
const DIR = join(BUILD, 'assets/diagrams');
const ids = readdirSync(DIR).map((f) => f.replace('.svg', ''));
const svg = (id: string) => readFileSync(join(DIR, `${id}.svg`), 'utf8');
const decode = (s: string) => s.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const drawnText = (s: string) =>
  [...s.replace(/<title>.*?<\/title>/s, '').matchAll(/<(?:text|tspan)[^>]*>([^<]+)</g)].map((m) => decode(m[1]).trim()).filter(Boolean);

it('the files match the drawing code (run npm run gen:diagrams)', async () => {
  const drawn = await renderDiagrams(BUILD);
  expect(Object.keys(drawn)).toHaveLength(32);
  expect([...ids].sort()).toEqual(Object.keys(drawn).sort());
  for (const id of ids) expect(svg(id) === drawn[id], id).toBe(true);
});

it.each(ids)('%s stands on its own', (id) => {
  const s = svg(id);
  expect(drawnText(s)).toContain(NOT_TO_SCALE);
  expect(s).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" [^>]*role="img"/);
  expect(s).toMatch(/<title>[^<]+<\/title>/);
  expect(s).toContain('<style>');
  expect(s).not.toContain('var(');
});

it('every diagram in every guide says it is not to scale, and what it is for, in the same words', () => {
  const files = readdirSync('builds').flatMap((slug) => {
    const dir = join('builds', slug, 'assets/diagrams');
    return existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.svg')).map((f) => join(dir, f)) : [];
  });
  expect(files.length).toBeGreaterThan(50);
  for (const f of files) expect(drawnText(readFileSync(f, 'utf8')), f).toContain('Not to scale. For order and orientation only.');
});

it('no ID is used in two files', () => {
  const all = ids.flatMap((id) => [...svg(id).matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  expect(new Set(all).size).toBe(all.length);
});

describe('crank nose', () => {
  const labels = [...svg('crank-front').matchAll(/<text x="([\d.]+)"[^>]*>(?:<tspan[^>]*>)?([^<]+)</g)].map((m) => ({ x: Number(m[1]), t: decode(m[2]) }));
  const x = (t: string) => labels.find((l) => l.t === t)!.x;

  it('is in the order of parts list fig. 34', () =>
    expect([...CRANK_FRONT_ORDER]).toEqual(['#3 main bearing', 'crank gear', 'spacer', 'distributor gear', 'snap ring', '#4 main bearing', 'slinger']));

  it('has the flywheel end on the left', () => {
    const xs = CRANK_FRONT_ORDER.map(x);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
    expect(x('flywheel end')).toBeLessThan(x('#3 main bearing'));
    expect(x('slinger')).toBeLessThan(x('pulley end'));
  });

  it('is listed from the pulley end in the exploded view', () => {
    expect([...NOSE_FROM_PULLEY_END]).toEqual([...CRANK_FRONT_ORDER].reverse());
    const listed = [...svg('crank-exploded').matchAll(/<text x="[\d.]+" y="([\d.]+)"[^>]*><tspan[^>]*>([^<]+)</g)]
      .map((m) => ({ y: Number(m[1]), t: decode(m[2]) }))
      .filter((l) => (CRANK_FRONT_ORDER as readonly string[]).includes(l.t))
      .sort((p, q) => p.y - q.y)
      .map((l) => l.t);
    expect(listed).toEqual([...NOSE_FROM_PULLEY_END]);
  });
});

it('only main bearing #2 is split', () =>
  expect(BEARING_TYPE).toEqual({ '#1': 'full-circle', '#2': 'split', '#3': 'full-circle', '#4': 'full-circle' }));

it.each(['crank-exploded', 'crank-labeled', 'case-top-left'])('%s marks the split bearing with one line', (id) => {
  const body = svg(id).replace(/<style>.*?<\/style>/s, '');
  expect(body.match(/dg-splitline/g)).toHaveLength(1);
  expect(drawnText(svg(id))).toEqual(expect.arrayContaining(['#2', 'split']));
});

it('every label is in the build\'s own text', () => {
  const b = new BuildLookup(loadBuilds('builds').find((x) => x.slug === 'vw-air-cooled-1776')!);
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ');
  const flat = (v: unknown): string => (typeof v === 'string' ? b.plain(v) : v && typeof v === 'object' ? Object.values(v).map(flat).join(' ') : '');
  // Two labels are put together from a value's separate fields.
  const limits = b.values.measurements.map((m) => `limit ${m.limit ? formatQuantity(m.limit) : ''}; ${m.target ? formatQuantity(m.target) : ''} ${m.check.split(', ')[1] ?? ''}`);
  const text = norm([flat([b.build, b.full.steps, b.values, b.full.assets]), ...limits].join(' '));
  const missing = ids.flatMap((id) => drawnText(svg(id)).filter((t) => t !== NOT_TO_SCALE && !text.includes(norm(t))).map((t) => `${id}: ${t}`));
  expect(missing).toEqual([]);
});

it('the firing order diagram goes clockwise around the cap in the firing order', () => {
  const b = new BuildLookup(loadBuilds('builds').find((x) => x.slug === 'vw-air-cooled-1776')!);
  const posts = [...svg('firing-order').matchAll(/<circle[^>]* cx="(\d+)" cy="(\d+)" r="22"[^>]*><\/circle><text[^>]*><tspan[^>]*>(\d)</g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]), n: m[3] }));
  expect(posts).toHaveLength(4);
  const mid = (k: 'x' | 'y') => posts.reduce((sum, p) => sum + p[k], 0) / 4;
  // y grows downward in SVG, so a growing angle is clockwise.
  const angle = (p: { x: number; y: number }) => Math.atan2(p.y - mid('y'), p.x - mid('x'));
  const order = [...posts].sort((p, q) => angle(p) - angle(q)).map((p) => p.n);
  const from1 = [...order.slice(order.indexOf('1')), ...order.slice(0, order.indexOf('1'))];
  expect(from1.join('-')).toBe(b.build.conventions.firingOrder);
});
