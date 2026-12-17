import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { revisionLabel } from '../src/builds/labels';
import { changedProblems, draftsToRelease, type Snapshot } from '../src/builds/revisions';
import { inGuide } from '../scripts/guides';

const first = { number: 1, date: '2026-01-02', changes: ['First.'] };
const snap = (over: Partial<Snapshot> = {}): Snapshot => ({ files: { 'steps.json': 'a' }, revisions: [first], ids: ['A1', 'B1', 'T1'], ...over });
const draft = (...changes: string[]) => [{ number: 2, changes }, first];

it('labels a revision, and says when it is a draft', () => {
  expect(revisionLabel(first)).toBe('Revision 1, January 2, 2026');
  expect(revisionLabel({ number: 2, changes: ['x'] })).toBe('Revision 2 (draft)');
});

describe('picking the drafts to release', () => {
  const guides = [
    { slug: 'one', now: snap({ revisions: draft('A1: x.') }) },
    { slug: 'two', now: snap({ revisions: draft('B1: y.') }) },
    { slug: 'done', now: snap() },
  ];
  it('takes every draft when no guide is named', () => {
    expect(draftsToRelease(guides, []).map((g) => g.slug)).toEqual(['one', 'two']);
  });
  it('takes only the guides named', () => {
    expect(draftsToRelease(guides, ['two']).map((g) => g.slug)).toEqual(['two']);
  });
  it('stops on a guide that does not exist, or has no draft', () => {
    expect(() => draftsToRelease(guides, ['nope'])).toThrow('There is no guide called nope.');
    expect(() => draftsToRelease(guides, ['done'])).toThrow('done has no draft to release.');
  });
});

describe('a guide compared with its published revisions', () => {
  it('is fine when nothing changed, or when it was never published', () => {
    expect(changedProblems(snap(), [snap()])).toEqual([]);
    expect(changedProblems(snap({ revisions: [{ number: 1, changes: ['First.'] }] }), [])).toEqual([]);
  });
  it('needs a draft for any change', () => {
    expect(changedProblems(snap({ files: { 'steps.json': 'b' } }), [snap()]).join()).toMatch(/changed since revision 1.*Add revision 2/);
    expect(changedProblems(snap({ files: { 'steps.json': 'b' }, revisions: draft('B1: Clearer.') }), [snap()])).toEqual([]);
  });
  it('never lets a published revision change', () => {
    const edited = [{ number: 2, changes: ['x'] }, { ...first, changes: ['Something else.'] }];
    expect(changedProblems(snap({ files: { 'steps.json': 'b' }, revisions: edited }), [snap()]).join()).toMatch(/revision 1 is published, so it can't change/);
  });
  it('gets its date only from npm run release', () => {
    expect(changedProblems(snap({ revisions: [{ number: 2, date: '2026-02-02', changes: ['x'] }, first] }), [snap()]).join()).toMatch(/revision 2 has a date but was never released/);
    expect(changedProblems(snap(), []).join()).toMatch(/revision 1 has a date but was never released/);
  });
  it('says so when a number goes away, and never uses it again', () => {
    const gone = { files: { 'steps.json': 'b' }, ids: ['A1', 'T1'] };
    expect(changedProblems(snap({ ...gone, revisions: draft('Shorter.') }), [snap()]).join()).toMatch(/B1 is gone/);
    expect(changedProblems(snap({ ...gone, revisions: draft('B1: Removed.') }), [snap()])).toEqual([]);
    const second = snap({ ...gone, revisions: [{ number: 2, date: '2026-02-02', changes: ['B1: Removed.'] }, first] });
    const back = snap({ files: { 'steps.json': 'c' }, revisions: [{ number: 3, changes: ['B1: New.'] }, ...second.revisions] });
    expect(changedProblems(back, [snap(), second]).join()).toMatch(/B1 was used in revision 1.*Use a new number/);
  });
});

it('releases a draft: a date, a commit and a tag, and then changes need a new draft', () => {
  const dir = mkdtempSync(join(tmpdir(), 'osw-release-'));
  const root = resolve('.');
  const git = (...a: string[]) => execFileSync('git', a, { cwd: dir, encoding: 'utf8' });
  const run = (script: string, ...a: string[]) => {
    try {
      return { ok: true, out: execFileSync(join(root, 'node_modules/.bin/tsx'), [join(root, 'scripts', script), ...a], { cwd: dir, encoding: 'utf8', stdio: 'pipe', env: { ...process.env, BUILDS_DIR: 'builds' } }) };
    } catch (e) {
      return { ok: false, out: String((e as { stderr: string }).stderr) };
    }
  };
  mkdirSync(join(dir, 'builds'));
  cpSync('tests/fixtures/valid/twin-engine', join(dir, 'builds/twin-engine'), { recursive: true });
  const file = join(dir, 'builds/twin-engine/build.json');
  const edit = (f: (b: any) => void) => { const b = JSON.parse(readFileSync(file, 'utf8')); f(b); writeFileSync(file, JSON.stringify(b, null, 2) + '\n'); };
  edit((b) => (b.revisions = [{ number: 1, changes: ['First.'] }]));
  git('init', '-q', '-b', 'main'); git('config', 'user.name', 'Test'); git('config', 'user.email', 'test@example.com'); git('config', 'commit.gpgsign', 'false'); git('config', 'tag.gpgsign', 'false');
  git('add', '-A'); git('commit', '-qm', 'Start');

  expect(run('check-revisions.ts').ok).toBe(true);
  // Never released: it can go on the site, shown as DRAFT.
  expect(run('check-revisions.ts', '--published')).toEqual({ ok: true, out: expect.stringMatching(/twin-engine: revision 1 \(draft, never released/) });
  expect(run('release.ts').out).toContain('twin-engine-r1');
  expect(git('tag').trim()).toBe('twin-engine-r1');
  expect(git('status', '--short')).toBe('');
  expect(JSON.parse(readFileSync(file, 'utf8')).revisions[0].date).toMatch(/^\d{4}-\d\d-\d\d$/);
  expect(run('check-revisions.ts', '--published').ok).toBe(true);

  edit((b) => (b.summary = 'Changed.'));
  expect(run('check-revisions.ts').out).toMatch(/twin-engine: changed since revision 1/);
  expect(run('release.ts').ok).toBe(false);
  edit((b) => b.revisions.unshift({ number: 2, changes: ['Overview: new summary.'] }));
  expect(run('check-revisions.ts').ok).toBe(true);
  // Released, with unreleased changes on top: the site must wait for the release.
  expect(run('check-revisions.ts', '--published').out).toMatch(/twin-engine: revision 2 is a draft/);
  expect(run('release.ts').out).toMatch(/Commit your changes first/);
  git('commit', '-qam', 'Change');
  expect(run('release.ts').ok).toBe(true);
  expect(git('tag').trim().split('\n')).toEqual(['twin-engine-r1', 'twin-engine-r2']);
  rmSync(dir, { recursive: true, force: true });
}, 60_000);

it("counts a guide's own files as the guide, but not its builds or the code that draws its diagrams", () => {
  expect(inGuide('steps.json')).toBe(true);
  expect(inGuide('assets/diagrams/crank.svg')).toBe(true);
  expect(inGuide('diagrams-src/crank.ts')).toBe(false);
  expect(inGuide('built/maintainer/build.json')).toBe(false);
  expect(inGuide('built/maintainer/photos/head.jpg')).toBe(false);
});
