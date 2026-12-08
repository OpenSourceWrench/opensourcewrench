// The rules that keep a build's numbers right: docs/design.md, section 5.
import type { RawBuild } from './load';
import {
  CATEGORIES, FILES,
  type Asset, type Build, type FileName, type Source, type SourceRef, type Step, type Torque, type Values,
} from './schema';
import { parseText } from './text';

export interface Problem { build: string; file: string; id?: string; message: string }

export const formatProblem = (p: Problem) => `${p.build} ${p.file}${p.id ? ` ${p.id}` : ''}: ${p.message}`;

const TYPED_TORQUE = [/\d\s*(ft-?lbs?|Nm|kg-?m)\b/i, /\btorque\b[^.]*?\bto\s+(about\s+)?\.?\d/i];

/** Every string in a value, however deep, except IDs. */
function* strings(v: unknown): Generator<string> {
  if (typeof v === 'string') yield v;
  else if (Array.isArray(v)) for (const x of v) yield* strings(x);
  else if (v && typeof v === 'object') for (const x of Object.values(v)) yield* strings(x);
}

const duplicates = (ids: (string | number)[]) => [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];

export function checkBuild(raw: RawBuild): Problem[] {
  const out: Problem[] = [...raw.problems];
  const add = (file: string, id: string | undefined, message: string) => out.push({ build: raw.slug, file, id, message });

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(raw.slug)) add('build.json', undefined, 'folder name must be lowercase words joined with hyphens');

  // Each file against its schema first. The rules below run only on files that
  // passed, so one mistake doesn't hide the others.
  const valid: Partial<Record<FileName, unknown>> = {};
  for (const file of Object.keys(FILES) as FileName[]) {
    if (!(file in raw.files)) continue;
    const result = FILES[file].schema.safeParse(raw.files[file]);
    if (result.success) {
      valid[file] = raw.files[file];
      continue;
    }
    for (const issue of result.error.issues) {
      // Name the item the problem is in, when it has an ID.
      let node: any = raw.files[file];
      let id: string | undefined;
      let at = 0;
      issue.path.forEach((key, i) => {
        node = node?.[key as string];
        if (typeof node?.id === 'string') [id, at] = [node.id, i + 1];
      });
      const path = issue.path.slice(at).join('.');
      add(file, id, `${path ? `${path}: ` : ''}${issue.message}`);
    }
  }

  const build = valid['build.json'] as Build | undefined;
  const steps = (valid['steps.json'] as { steps: Step[] } | undefined)?.steps;
  const values = valid['values.json'] as Values | undefined;
  const sources = (valid['sources.json'] as { sources: Source[] } | undefined)?.sources;
  const assets = (valid['assets.json'] as { assets: Asset[] } | undefined)?.assets;

  // ---------- Revisions ----------
  build?.revisions.forEach((r, i, all) => {
    const wanted = all.length - i;
    if (r.number !== wanted) add('build.json', undefined, `revisions: found ${r.number} where ${wanted} should be. They go newest first, down to 1, with no gaps`);
    if (i > 0 && !r.date) add('build.json', undefined, `revisions: ${r.number} has no date. Only the newest can be a draft`);
    const older = all[i + 1]?.date;
    if (r.date && older && r.date < older) add('build.json', undefined, `revisions: ${r.number} is dated before ${all[i + 1].number}`);
  });

  // ---------- IDs ----------
  const rows = values && [...values.torque, ...values.measurements, ...values.sealant];
  const idLists: [string, { id: string }[] | undefined][] = [
    ['build.json', build && [...build.sheet, ...(build.notes ?? [])]],
    ['steps.json', steps], ['values.json', rows], ['sources.json', sources], ['assets.json', assets],
  ];
  for (const [file, list] of idLists) for (const id of duplicates((list ?? []).map((x) => x.id))) add(file, String(id), 'ID is used more than once');

  // ---------- References ----------
  const has = (list: { id: string }[] | undefined, id: string) => !list || list.some((x) => x.id === id);
  const homeOf = (id: string): [{ id: string }[] | undefined, string] =>
    id[0] === 'P' ? [build?.sheet, 'build.json'] : 'TMS'.includes(id[0]) ? [rows, 'values.json'] : [steps, 'steps.json'];

  function checkText(file: string, id: string | undefined, item: unknown) {
    for (const s of strings(item)) {
      for (const t of parseText(s)) {
        if (t.type === 'bad') add(file, id, `${t.raw} is not a reference. Write {T1}, {C5}, {src:id}, {diagram:id} or {confirm:text}`);
        else if (t.type === 'src' && !has(sources, t.id)) add(file, id, `{src:${t.id}} is not in sources.json`);
        else if (t.type === 'diagram' && !has(assets?.filter((a) => a.type === 'diagram'), t.id) && assets) add(file, id, `{diagram:${t.id}} is not in assets.json`);
        else if (t.type === 'ref') {
          const [list, where] = homeOf(t.id);
          if (!has(list, t.id)) add(file, id, `{${t.id}} is not in ${where}`);
          else if (t.part && values) {
            const stages = values.torque.find((x) => x.id === t.id)?.stages;
            if (t.part === 'stages' && !stages) add(file, id, `${t.id} has no stages`);
            if (typeof t.part === 'object' && !stages?.[t.part.stage - 1]) add(file, id, `${t.id} has no stage ${t.part.stage}`);
          }
        }
      }
    }
  }
  const checkAssets = (file: string, id: string | undefined, ids: string[] = []) => {
    for (const a of ids) if (!has(assets, a)) add(file, id, `asset ${a} is not in assets.json`);
  };

  // ---------- build.json ----------
  if (build) {
    const { sheet, categories, notes, ...rest } = build;
    checkText('build.json', undefined, rest);
    for (const p of sheet) checkText('build.json', p.id, p);
    for (const n of notes ?? []) checkText('build.json', n.id, n);
    if (!has(assets, build.cover)) add('build.json', undefined, `cover ${build.cover} is not in assets.json`);
    checkAssets('build.json', undefined, build.conventions.assets);
    for (const g of build.gallery ?? []) checkAssets('build.json', undefined, g.assets);

    for (const { id } of CATEGORIES) {
      const c = categories[id];
      checkText('build.json', id, c);
      checkAssets('build.json', id, c.assets);
      if (!c.steps && !c.doneIn && !c.skip) add('build.json', id, 'needs steps, or doneIn with the steps that do it, or skip with a reason');
      if (c.skip && (c.steps || c.doneIn)) add('build.json', id, "is skipped, so it can't have steps or doneIn");
      for (const s of c.doneIn ?? []) {
        if (!has(steps, s)) add('build.json', id, `doneIn ${s} is not in steps.json`);
        if (s[0] === id) add('build.json', id, `doneIn ${s} is in this category. List it in steps`);
      }
    }
    if (values) for (const k of ['torque', 'measurements', 'sealant'] as const) if (!values[k].length) add('values.json', undefined, `needs ${k}`);
    if (sources && !sources.length) add('sources.json', undefined, 'needs sources');
    if (steps) {
      const used = new Set(steps.flatMap((s) => [...strings(s)].flatMap(parseText)).flatMap((x) => (x.type === 'ref' ? [x.id] : [])));
      for (const p of sheet) if (!used.has(p.id)) add('build.json', p.id, `is in no step. Add {${p.id}} to the parts of the step that uses it`);
    }
  }

  // ---------- steps.json ----------
  if (steps) {
    for (const s of steps) {
      checkText('steps.json', s.id, s);
      checkAssets('steps.json', s.id, s.assets);
      for (const id of [s.torque, s.measurements, s.sealant].flatMap((r) => r?.ids ?? [])) {
        if (!has(rows, id)) add('steps.json', s.id, `${id} is not in values.json`);
      }
      for (const text of strings(s)) {
        const plain = text.replace(/\{[^{}]*\}/g, '');
        if (TYPED_TORQUE.some((re) => re.test(plain))) add('steps.json', s.id, `has a typed torque. Use a reference such as {T1}: "${text}"`);
      }
    }
    if (build) {
      const order = CATEGORIES.flatMap((c) => build.categories[c.id].steps ?? []);
      for (const { id: letter } of CATEGORIES) {
        for (const id of build.categories[letter].steps ?? []) {
          if (!has(steps, id)) add('build.json', letter, `step ${id} is not in steps.json`);
          if (id[0] !== letter) add('steps.json', id, `is listed in category ${letter}, but its letter is ${id[0]}`);
        }
      }
      for (const s of steps) {
        const n = order.filter((id) => id === s.id).length;
        if (n === 0) add('steps.json', s.id, 'is in no category');
        if (n > 1) add('steps.json', s.id, `is listed ${n} times`);
        for (const r of s.requires ?? []) {
          if (!has(steps, r)) add('steps.json', s.id, `requires ${r}, which is not in steps.json`);
          else if (order.indexOf(r) >= order.indexOf(s.id)) add('steps.json', s.id, `requires ${r}, which comes later`);
        }
      }
    }
  }

  // ---------- values.json ----------
  if (values) {
    for (const v of [...values.torque, ...values.measurements]) {
      checkText('values.json', v.id, v);
      const refs: SourceRef[] = ('sources' in v && v.sources) || [];
      for (const r of refs) if (!has(sources, r.id)) add('values.json', v.id, `source ${r.id} is not in sources.json`);
      if (v.status !== 'sourced' || !sources) continue;
      const cited = refs.flatMap((r) => sources.filter((s) => s.id === r.id));
      if (cited.length && cited.every((s) => s.type === 'forum')) add('values.json', v.id, 'is sourced by a forum alone. Add another kind of source, or make it confirm');
      for (const s of cited) {
        if (build && !s.appliesTo.includes('any') && !s.appliesTo.includes(build.engine.family)) {
          add('values.json', v.id, `source ${s.id} is for ${s.appliesTo.join(', ')}, not ${build.engine.family}`);
        }
      }
    }
    for (const s of values.sealant) checkText('values.json', s.id, s);
    for (const t of values.torque) checkStages(t, (m) => add('values.json', t.id, m));
  }

  // ---------- assets.json ----------
  if (assets) {
    for (const a of assets) {
      checkText('assets.json', a.id, a);
      if (!raw.assetFiles.includes(a.file)) add('assets.json', a.id, `assets/${a.file} is missing`);
      if (a.type === 'diagram' && !a.number) add('assets.json', a.id, 'is a diagram, so it needs a number');
      if (a.type !== 'diagram' && a.number) add('assets.json', a.id, 'has a number, but only diagrams are numbered');
    }
    assets.forEach((a, i) => {
      if (a.number && assets.slice(0, i).some((b) => b.number === a.number)) add('assets.json', a.id, `diagram number ${a.number} is already used`);
    });
    for (const f of raw.assetFiles) if (!assets.some((a) => a.file === f)) add('assets.json', undefined, `assets/${f} is not listed`);
  }
  return out;
}

function checkStages(t: Torque, problem: (message: string) => void) {
  const last = t.stages?.at(-1);
  if (!last) return;
  if ('angle' in last) {
    if (!('text' in t.final)) problem('the last stage is an angle, so final must be text giving the whole sequence');
  } else {
    const final = 'value' in t.final ? t.final.value : undefined;
    if (final !== last.value) problem(`the last stage is ${last.value} but the final value is ${final ?? 'not a single value'}`);
  }
}
