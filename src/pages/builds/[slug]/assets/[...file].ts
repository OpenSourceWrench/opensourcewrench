import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { APIRoute } from 'astro';
import { loadStubs } from '../../../../builds/load';
import { allBuilds } from '../../../../builds/lookup';

const TYPES: Record<string, string> = { svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif' };

const picture = (slug: string, dir: string, file: string) => ({ params: { slug, file }, props: { path: join(dir, 'assets', file) } });
export const getStaticPaths = () => [
  ...allBuilds().flatMap((b) => b.full.assets.map((a) => picture(b.slug, b.full.dir, a.file))),
  ...loadStubs().map((s) => picture(s.slug, s.dir, s.image.file)),
];

export const GET: APIRoute = ({ props }) =>
  new Response(new Uint8Array(readFileSync(props.path)), { headers: { 'Content-Type': TYPES[props.path.split('.').pop()!.toLowerCase()] ?? 'application/octet-stream' } });
