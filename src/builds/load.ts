// Reads build folders from disk.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join, relative, sep } from 'node:path';
import { checkBuild, formatProblem, type Problem } from './check';
import { FILES, ProvidersFileSchema, StubSchema, type Asset, type Built, type Photo, type Provider, type Build, type FileName, type Purchased, type Source, type Step, type Stub, type Values } from './schema';

export interface RawBuild {
  slug: string;
  dir: string;
  files: Partial<Record<FileName, unknown>>;
  /** Paths inside assets/. */
  assetFiles: string[];
  /** The builds made from this guide, in built/. */
  built: RawBuilt[];
  problems: Problem[];
}

export type BuiltFileName = 'build.json' | 'photos.json';
export interface RawBuilt {
  id: string;
  dir: string;
  files: Partial<Record<BuiltFileName, unknown>>;
  /** Files inside photos/. */
  photoFiles: string[];
}

/** One real engine made from a guide. */
export interface FullBuilt { id: string; dir: string; built: Built; photos: Photo[] }

export interface FullBuild {
  slug: string;
  dir: string;
  build: Build;
  steps: Step[];
  values: Values;
  sources: Source[];
  assets: Asset[];
  purchased?: Purchased;
  /** The maintainer's build first, then the rest by id. */
  built: FullBuilt[];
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
  const raw: RawBuild = { slug, dir, files: {}, assetFiles: [], built: [], problems: [] };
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
  raw.built = folders(join(dir, 'built')).map((b) => readBuilt(slug, b, raw.problems));
  return raw;
}

/** One build's files. Bad JSON and a missing build.json become problems, not exceptions. */
function readBuilt(slug: string, dir: string, problems: Problem[]): RawBuilt {
  const id = basename(dir);
  const built: RawBuilt = { id, dir, files: {}, photoFiles: [] };
  for (const file of ['build.json', 'photos.json'] as const) {
    const path = join(dir, file);
    if (!existsSync(path)) continue;
    try {
      built.files[file] = JSON.parse(readFileSync(path, 'utf8'));
    } catch (e) {
      problems.push({ build: slug, file: `built/${id}/${file}`, message: `is not valid JSON (${(e as Error).message})` });
    }
  }
  const photos = join(dir, 'photos');
  if (existsSync(photos)) built.photoFiles = readdirSync(photos, { withFileTypes: true }).filter((e) => e.isFile()).map((e) => e.name).sort();
  return built;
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
  return raws.map(({ slug, dir, files, built }) => ({
    slug,
    dir,
    build: files['build.json'] as Build,
    steps: (files['steps.json'] as { steps: Step[] }).steps,
    values: files['values.json'] as Values,
    sources: (files['sources.json'] as { sources: Source[] }).sources,
    assets: (files['assets.json'] as { assets: Asset[] }).assets,
    purchased: files['purchased.json'] as Purchased | undefined,
    built: built
      .map((b) => ({ id: b.id, dir: b.dir, built: b.files['build.json'] as Built, photos: (b.files['photos.json'] as { photos: Photo[] } | undefined)?.photos ?? [] }))
      .sort((a, b) => Number(b.id === 'maintainer') - Number(a.id === 'maintainer') || a.id.localeCompare(b.id)),
  }));
}
