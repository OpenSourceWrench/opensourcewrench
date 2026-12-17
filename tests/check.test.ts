import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkBuild, formatProblem } from '../src/builds/check';
import { readBuild, readStub, type RawBuild } from '../src/builds/load';

const VALID = 'tests/fixtures/valid';
const read = (slug: string) => structuredClone(readBuild(join(VALID, slug)));
const problems = (raw: RawBuild) => checkBuild(raw).map(formatProblem);
// Broken copies are made in memory, so the files are loosely typed here.
type Files = Record<'build' | 'steps' | 'values' | 'sources' | 'assets', any>;
function broken(slug: string, change: (f: Files, raw: RawBuild) => void) {
  const raw = read(slug);
  const f = Object.fromEntries(['build', 'steps', 'values', 'sources', 'assets'].map((n) => [n, raw.files[`${n}.json` as 'build.json']])) as Files;
  change(f, raw);
  return problems(raw);
}

it.each(['type4-guide', 'twin-engine', 'marine-engine'])('%s passes', (slug) => expect(problems(read(slug))).toEqual([]));

const G = 'type4-guide';
const step = (f: Files, id: string) => f.steps.steps.find((s: any) => s.id === id);
const cases: [string, string, (f: Files, raw: RawBuild) => void, string | RegExp][] = [
  ['a field that is not in the format', G, (f) => (f.build.extra = 1), /^type4-guide build\.json: .*extra/],
  ['no revisions', G, (f) => (f.build.revisions = []), /build\.json: revisions/],
  ['a gap in the revisions', 'marine-engine', (f) => (f.build.revisions[0].number = 3), /revisions: found 3 where 2 should be/],
  ['an old revision with no date', 'marine-engine', (f) => delete f.build.revisions[1].date, /revisions: 1 has no date. Only the newest can be a draft/],
  ['revisions with dates out of order', 'marine-engine', (f) => (f.build.revisions[0].date = '2025-01-01'), /revisions: 2 is dated before 1/],
  ['a revision that says nothing', G, (f) => (f.build.revisions[0].changes = []), /build\.json: revisions\.0\.changes/],
  ['a missing category', G, (f) => delete f.build.categories.K, /build\.json: categories\.K/],
  ['an empty category', G, (f) => (f.build.categories.K = {}), /build\.json K: needs steps, or doneIn/],
  ['a category with an empty list of steps', G, (f) => (f.build.categories.K = { steps: [] }), /build\.json: categories\.K\.steps/],
  ['a skip with no reason', G, (f) => (f.build.categories.K.skip = ''), /build\.json: categories\.K\.skip/],
  ['a skipped category with steps', G, (f) => (f.build.categories.C.skip = 'No.'), /build\.json C: is skipped, so it can't have steps/],
  ['a made-up category', G, (f) => (f.build.categories.M = { skip: 'No.' }), /build\.json: categories: .*M/],
  ['doneIn a step that does not exist', G, (f) => (f.build.categories.D.doneIn = ['B9']), /build\.json D: doneIn B9 is not in steps\.json/],
  ['doneIn its own step', G, (f) => (f.build.categories.C.doneIn = ['C1']), /build\.json C: doneIn C1 is in this category/],
  ['a step with no list of parts', G, (f) => delete step(f, 'C1').parts, /steps\.json C1: parts/],
  ['a step with no list of tools', G, (f) => delete step(f, 'C1').tools, /steps\.json C1: tools/],
  ['a step with no checks', G, (f) => (step(f, 'C1').checks = []), /steps\.json C1: checks/],
  ['a part that no step uses', G, (f) => (step(f, 'A1').parts = []), /build\.json P1: is in no step/],
  ['no torque', G, (f) => (f.values.torque = []), /values\.json: needs torque/],
  ['no measurements', G, (f) => (f.values.measurements = []), /values\.json: needs measurements/],
  ['no sealant', G, (f) => (f.values.sealant = []), /values\.json: needs sealant/],
  ['no sources', G, (f) => (f.sources.sources = []), /sources\.json: needs sources/],
  ['an ID used twice', G, (f) => f.values.torque.push(f.values.torque[0]), 'type4-guide values.json T1: ID is used more than once'],
  ['a step in no category', G, (f) => f.build.categories.C.steps.pop(), 'type4-guide steps.json C2: is in no category'],
  ['a step listed twice', G, (f) => f.build.categories.C.steps.push('C2'), /C2: is listed 2 times/],
  ['a step whose letter is not its category', G, (f) => { f.build.categories.B.steps.push('C2'); f.build.categories.C.steps.pop(); }, /C2: .*category B/],
  ['a category listing a step that does not exist', G, (f) => f.build.categories.C.steps.push('C9'), /build\.json C: step C9 is not in steps\.json/],
  ['an unknown torque reference', G, (f) => step(f, 'C2').procedure.push('See {T88}'), 'type4-guide steps.json C2: {T88} is not in values.json'],
  ['an unknown ID in a torque list', G, (f) => step(f, 'C2').torque.ids.push('T77'), /steps\.json C2: T77 is not in values\.json/],
  ['an unknown source in text', G, (f) => step(f, 'C1').procedure.push('{src:nope}'), /C1: \{src:nope\} is not in sources\.json/],
  ['an unknown source on a value', G, (f) => (f.values.torque[0].sources[0].id = 'nope'), /values\.json T1: source nope is not in sources\.json/],
  ['an unknown diagram', G, (f) => step(f, 'C1').procedure.push('{diagram:nope}'), /C1: \{diagram:nope\} is not in assets\.json/],
  ['an unknown asset on a step', G, (f) => step(f, 'C1').assets.push('nope'), /C1: asset nope is not in assets\.json/],
  ['an unknown cover', G, (f) => (f.build.cover = 'nope'), /build\.json: cover nope is not in assets\.json/],
  ['requires a step that does not exist', G, (f) => (step(f, 'C2').requires = ['E1']), /C2: requires E1, which is not in steps\.json/],
  ['requires a later step', G, (f) => (step(f, 'A1').requires = ['C2']), /A1: requires C2, which comes later/],
  ['a source for another engine', G, (f) => (f.sources.sources[0].appliesTo = ['vw-type1']), /T1: source fake-manual is for vw-type1, not vw-type4/],
  ['sourced by a forum alone', G, (f) => (f.values.torque[0].sources = [{ id: 'fake-forum' }]), /T1: .*forum/],
  ['a last stage that is not the final value', G, (f) => (f.values.torque[1].stages[1].value = '23'), /T2: the last stage is 23 but the final value is 22/],
  ['an angle with a numeric final', 'marine-engine', (f) => (f.values.torque[0].final = { value: '222', unit: 'ft-lb' }), /T1: .*angle/],
  ['a typed torque with no unit', G, (f) => step(f, 'C2').procedure.push('Torque the nuts to 14.'), /C2: has a typed torque/],
  ['a typed torque with a unit', G, (f) => step(f, 'C2').procedure.push('Tighten to 14 ft-lb'), /C2: has a typed torque/],
  ['a missing asset file', G, (_f, raw) => (raw.assetFiles = raw.assetFiles.filter((a) => a !== 'cover.svg')), /assets\.json cover: assets\/cover\.svg is missing/],
  ['an unlisted asset file', G, (_f, raw) => raw.assetFiles.push('extra.png'), /assets\.json: assets\/extra\.png is not listed/],
  ['no alt text', G, (f) => (f.assets.assets[0].alt = ''), /assets\.json cover: .*alt/],
  ['two diagrams with one number', G, (f, raw) => { f.assets.assets.push({ ...f.assets.assets[1], id: 'other', file: 'other.svg' }); raw.assetFiles.push('other.svg'); }, /other: diagram number 1 is already used/],
  ['a diagram with no number', G, (f) => delete f.assets.assets[1].number, /nut-pattern: .*number/],
  ['an open brace in a step', G, (f) => step(f, 'C2').procedure.push('See {T1'), /steps\.json C2: .*\{/],
  ['an open brace in a value note', G, (f) => (f.values.torque[0].notes = 'See {T1'), /values\.json T1: /],
  ['an open brace in a caption', G, (f) => (f.assets.assets[1].caption = 'See {T1'), /assets\.json nut-pattern: /],
  ['a stage that does not exist', G, (f) => step(f, 'C2').procedure.push('{T2.stage9}'), /C2: T2 has no stage 9/],
  ['stages on a torque that has none', G, (f) => step(f, 'C2').procedure.push('{T1.stages}'), /C2: T1 has no stages/],
  ['a bad folder name', G, (_f, raw) => (raw.slug = 'My Build'), /My Build build\.json: folder name/],
];

describe('rejects', () => {
  it.each(cases)('%s', (_name, slug, change, expected) => {
    const found = broken(slug, change);
    if (typeof expected === 'string') expect(found).toContain(expected);
    else expect(found.join('\n')).toMatch(new RegExp(expected.source, 'm'));
  });
});

describe('accepts', () => {
  it.each<[string, (f: Files) => void]>([
    ['torque by reference', (f) => step(f, 'C2').procedure.push('Torque the nuts to {T1}.')],
    ['an angle of crank turn', (f) => step(f, 'C2').procedure.push('Turn it 180 degrees')],
    ['a forum next to a manual', (f) => f.values.torque[0].sources.push({ id: 'fake-forum' })],
    ['a source for any engine', (f) => (f.sources.sources[0].appliesTo = ['any'])],
  ])('%s', (_name, change) => expect(broken(G, change)).toEqual([]));
});

it('reports broken JSON and missing files in one run', () => {
  const dir = join(mkdtempSync(join(tmpdir(), 'osw-')), 'broken-build');
  cpSync(join(VALID, G), dir, { recursive: true });
  writeFileSync(join(dir, 'steps.json'), '{ nope');
  rmSync(join(dir, 'sources.json'));
  const found = problems(readBuild(dir)).join('\n');
  expect(found).toMatch(/broken-build steps\.json: is not valid JSON/);
  expect(found).toMatch(/broken-build sources\.json: is missing/);
});

it('checks stubs: a name and a picture, and nothing else', () => {
  expect(readStub(join(VALID, 'planned-engine')).problems).toEqual([]);
  const dir = join(mkdtempSync(join(tmpdir(), 'osw-')), 'planned');
  const found = (stub: unknown) => { writeFileSync(join(dir, 'stub.json'), JSON.stringify(stub)); return readStub(dir).problems.map(formatProblem).join('\n'); };
  cpSync(join(VALID, 'planned-engine'), dir, { recursive: true });
  const ok = { engine: { manufacturer: 'A', name: 'B' }, image: { file: 'cover.svg', alt: 'C' } };
  expect(found(ok)).toBe('');
  expect(found({ ...ok, engine: { name: 'B' } })).toMatch(/planned stub\.json: engine\.manufacturer/);
  expect(found({ ...ok, image: { ...ok.image, file: 'other.png' } })).toMatch(/assets\/other\.png is missing/);
  writeFileSync(join(dir, 'build.json'), '{}');
  expect(found(ok)).toMatch(/build\.json is here too/);
});

describe('builds made from a guide', () => {
  const builtProblems = (change: (b: any, photos: any, raw: RawBuild) => void) => {
    const raw = read(G);
    const built = raw.built[0];
    change(built.files['build.json'], built.files['photos.json'], raw);
    return problems(raw).join('\n');
  };
  const B = 'type4-guide built/tester/build.json';
  const P = 'type4-guide built/tester/photos.json';
  it('reads the made-up build', () => {
    const raw = read(G);
    expect(raw.built.map((b) => b.id)).toEqual(['tester']);
    expect(raw.built[0].photoFiles).toEqual(['oil-pump.jpg', 'van.jpg']);
  });
  it.each<[string, (b: any, photos: any, raw: RawBuild) => void, string]>([
    ['a tweak on a step the guide does not have', (b) => (b.tweaks[0].step = 'K9'), `${B}: tweak on K9, which is not a step in the guide`],
    ['a part the guide does not have', (b) => (b.parts[0].id = 'P99'), `${B} P99: is not a part in the guide`],
    ['a value the guide does not have', (b) => (b.values[0].id = 'T99'), `${B} T99: is not a value in the guide`],
    ['a value listed twice', (b) => b.values.push(b.values[0]), `${B} T2: is listed more than once`],
    ['a guide revision that does not exist yet', (b) => (b.guideRevision = 9), `${B}: guideRevision 9 is newer than the guide's newest revision, 1`],
    ['a cover that is not one of its photos', (b) => (b.cover = 'nope'), `${B}: cover nope is not in photos.json`],
    ['a picture of what it is installed in that is not one of its photos', (b) => (b.installedIn.pictures = ['nope']), `${B}: picture nope is not in photos.json`],
    ['a source id the guide already uses', (b) => (b.sources[0].id = 'fake-manual'), `${B} fake-manual: the guide has a source with this id`],
    ['an unknown source in a tweak', (b) => (b.tweaks[0].text += ' {src:nope}'), `${B}: {src:nope} is not in sources.json`],
    ['a typed torque in a tweak', (b) => (b.tweaks[0].text = 'Tightened to 24 ft-lb.'), `${B}: has a typed torque. Use a reference such as {T1}: "Tightened to 24 ft-lb."`],
    ['a photo file that is not there', (_b, p) => (p.photos[0].file = 'gone.jpg'), `${P} oil-pump: photos/gone.jpg is missing`],
    ['a photo file that is not listed', (_b, _p, raw) => raw.built[0].photoFiles.push('extra.jpg'), `${P}: photos/extra.jpg is not listed`],
    ['a photo on a step the guide does not have', (_b, p) => (p.photos[0].step = 'K9'), `${P} oil-pump: step K9 is not a step in the guide`],
    ['two photos with one id', (_b, p) => p.photos.push({ ...p.photos[0], file: 'oil-pump.jpg' }), `${P} oil-pump: ID is used more than once`],
    ['a build folder name that is not lowercase words', (_b, _p, raw) => (raw.built[0].id = 'My Build'), 'type4-guide built/My Build/build.json: folder name must be lowercase words joined with hyphens'],
  ])('rejects %s', (_name, change, expected) => expect(builtProblems(change)).toContain(expected));
  it('reports a build with no build.json', () => {
    expect(builtProblems((_b, _p, raw) => delete raw.built[0].files['build.json'])).toContain(`${B}: is missing`);
  });
});
