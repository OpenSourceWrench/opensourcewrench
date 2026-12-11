import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { APIRoute } from 'astro';
import { allBuilds } from '../../../../../../builds/lookup';

const TYPES: Record<string, string> = { jpg: 'image/jpeg', webp: 'image/webp' };

export const getStaticPaths = () =>
  allBuilds().flatMap((lookup) => lookup.builds().flatMap((b) => b.photos.map((p) => ({ params: { slug: lookup.slug, build: b.id, file: p.file }, props: { path: join(b.dir, 'photos', p.file) } }))));

export const GET: APIRoute = ({ props }) =>
  new Response(new Uint8Array(readFileSync(props.path)), { headers: { 'Content-Type': TYPES[props.path.split('.').pop()!.toLowerCase()] ?? 'application/octet-stream' } });
