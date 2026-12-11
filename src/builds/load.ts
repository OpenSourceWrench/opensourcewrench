// Reads build folders from disk.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join, relative, sep } from 'node:path';
import { checkBuild, formatProblem, type Problem } from './check';
import { FILES, ProvidersFileSchema, StubSchema, type Asset, type Provider, type Build, type FileName, type Purchased, type Source, type Step, type Stub, type Values } from './schema';

export interface RawBuild {
  slug: string;
  dir: string;
  files: Partial<Record<FileName, unknown>>;
  /** Paths inside assets/. */
  assetFiles: string[];
  problems: Problem[];
}

export interface FullBuild {
  slug: string;
  dir: string;
  build: Build;
  steps: Step[];
  values: Values;
  sources: Source[];
  assets: Asset[];
  purchased?: Purchased;
}

export const buildsDir = () => process.env.BUILDS_DIR ?? 'builds';

const folders = (dir: string): string[] =>
  existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => join(dir, e.name)).sort() : [];
const isStub = (dir: string) => existsSync(join(dir, 'stub.json'));

export const buildFolders = (dir = buildsDir()) => folders(dir).filter((d) => !isStub(d));
export const stubFolders = (dir = buildsDir()) => folders(dir).filter(isStub);

export interface FullStub extends Stub { slug: string; dir: string }

/** A stub and what's wrong with it. */
export function readStub(dir: string): { stub?: FullStub; problems: Problem[] } {
  const slug = basename(dir);
  const bad = (message: string) => ({ build: slug, file: 'stub.json', message });
  let data: unknown;
  try {
    data = JSON.parse(readFileSync(join(dir, 'stub.json'), 'utf8'));
  } catch (e) {
    return { problems: [bad(`is not valid JSON (${(e as Error).message})`)] };
  }
  const result = StubSchema.safeParse(data);
  if (!result.success) return { problems: result.error.issues.map((i) => bad(`${i.path.join('.')}: ${i.message}`)) };
  const problems: Problem[] = [];
  if (!existsSync(join(dir, 'assets', result.data.image.file))) problems.push(bad(`assets/${result.data.image.file} is missing`));
  for (const file of Object.keys(FILES)) if (existsSync(join(dir, file))) problems.push(bad(`is for a planned engine, but ${file} is here too. Delete stub.json when the build is ready`));
  return { stub: { ...result.data, slug, dir }, problems };
}

export function loadStubs(dir = buildsDir()): FullStub[] {
  const all = stubFolders(dir).map(readStub);
  const problems = all.flatMap((s) => s.problems);
  if (problems.length) throw new Error(`Problems in ${dir}:\n${problems.map(formatProblem).join('\n')}`);
  return all.map((s) => s.stub!);
}

/** Bad JSON and missing files become problems, not exceptions. */
export function readBuild(dir: string): RawBuild {
  const slug = basename(dir);
  const raw: RawBuild = { slug, dir, files: {}, assetFiles: [], problems: [] };
  for (const file of Object.keys(FILES) as FileName[]) {
    const path = join(dir, file);
    if (!existsSync(path)) {
      if (FILES[file].required) raw.problems.push({ build: slug, file, message: 'is missing' });
      continue;
    }
    try {
      raw.files[file] = JSON.parse(readFileSync(path, 'utf8'));
    } catch (e) {
      raw.problems.push({ build: slug, file, message: `is not valid JSON (${(e as Error).message})` });
    }
  }
  const assets = join(dir, 'assets');
  if (existsSync(assets)) {
    raw.assetFiles = readdirSync(assets, { recursive: true, withFileTypes: true })
      .filter((e) => e.isFile())
      .map((e) => relative(assets, join(e.parentPath, e.name)).split(sep).join('/'))
      .sort();
  }
  return raw;
}

/** The providers in builds/providers.json, or none if there's no such file. */
export function loadProviders(dir = buildsDir()): Provider[] {
  const file = join(dir, 'providers.json');
  if (!existsSync(file)) return [];
  const parsed = ProvidersFileSchema.safeParse(JSON.parse(readFileSync(file, 'utf8')));
  if (!parsed.success) throw new Error(`Problems in ${file}:\n${parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('\n')}`);
  return parsed.data.providers;
}

/** Checks every build, and throws one error listing every problem. */
export function loadBuilds(dir = buildsDir()): FullBuild[] {
  const raws = buildFolders(dir).map(readBuild);
  const problems = raws.flatMap(checkBuild);
  if (problems.length) throw new Error(`Problems in ${dir}:\n${problems.map(formatProblem).join('\n')}`);
  return raws.map(({ slug, dir, files }) => ({
    slug,
    dir,
    build: files['build.json'] as Build,
    steps: (files['steps.json'] as { steps: Step[] }).steps,
    values: files['values.json'] as Values,
    sources: (files['sources.json'] as { sources: Source[] }).sources,
    assets: (files['assets.json'] as { assets: Asset[] }).assets,
    purchased: files['purchased.json'] as Purchased | undefined,
  }));
}
