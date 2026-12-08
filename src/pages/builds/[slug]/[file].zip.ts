import type { APIRoute } from 'astro';
import { zipBuild, zipName } from '../../../builds/download';
import { allBuilds } from '../../../builds/lookup';

export const getStaticPaths = () => allBuilds().map((b) => ({ params: { slug: b.slug, file: zipName(b.full) }, props: { full: b.full } }));
export const GET: APIRoute = ({ props }) => new Response(zipBuild(props.full), { headers: { 'Content-Type': 'application/zip' } });
