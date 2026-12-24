// Shaded solids for the base drawings: turned parts, and plates and gears cut from an outline.
// They're only used in bases, so they can have as many faces as they need. See scripts/diagram-art.tsx.
import type { ReactNode } from 'react';
import { fill, METALS, path, type Metal, type V3, type view } from '../../../scripts/diagram-art';

type P2 = [number, number];
type Axis = 'x' | 'y' | 'z';
type View = ReturnType<typeof view>;
type Poly = { pts: V3[]; normal: V3; /** Which sides get an ink line. */ ink: [number, number][] };

const INK = '#1d2327';
/** From a part's own directions (across, up, along its axis) to the scene's. */
const place = (axis: Axis, c: V3, p: number, q: number, d: number): V3 =>
  axis === 'x' ? [c[0] + d, c[1] + p, c[2] + q] : axis === 'y' ? [c[0] + p, c[1] + d, c[2] + q] : [c[0] + p, c[1] + q, c[2] + d];
const area = (o: P2[]) => o.reduce((s, [x, y], i) => { const [a, b] = o[(i + 1) % o.length]; return s + x * b - a * y; }, 0) / 2;
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => { const A = rgb(a); const B = rgb(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };

/** Points around a circle. */
export const ring = (r: number, cx = 0, cy = 0, n = 48): P2[] => Array.from({ length: n }, (_x, i) => { const a = (i / n) * 2 * Math.PI; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
/** A sprocket or gear outline. */
export const teeth = (count: number, r: number, depth: number, land = 0.24): P2[] =>
  Array.from({ length: count }, (_x, i) => {
    const step = (2 * Math.PI) / count;
    const at = (k: number, rad: number): P2 => [rad * Math.cos((i + k) * step), rad * Math.sin((i + k) * step)];
    return [at(0, r - depth), at(0.5 - land, r - depth), at(0.5 - land / 2.6, r), at(0.5 + land / 2.6, r), at(0.5 + land, r - depth)];
  }).flat();

export function solids(v: View) {
  const zero = v.at(0, 0, 0);
  const toCamera = (n: V3): V3 => { const [x, y] = v.at(...n); return [x - zero[0], zero[1] - y, v.near(...n)]; };
  const unit = (n: V3): V3 => { const l = Math.hypot(...n) || 1; return [n[0] / l, n[1] / l, n[2] / l]; };
  const LIGHT = unit([-0.25, 0.7, 0.75]);
  const size = Math.hypot(v.at(0, 0, 1)[0] - zero[0], v.at(0, 0, 1)[1] - zero[1]) || 1;

  const shade = (metal: Metal, normal: V3, dim: number) => {
    const c = toCamera(normal);
    const n = unit([c[0] / size, c[1] / size, c[2]]);
    const lit = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2] - dim;
    const [light, mid, dark] = METALS[metal];
    return lit > 0.45 ? mix(mid, light, Math.min(1, (lit - 0.45) / 0.45)) : mix(dark, mid, Math.max(0, Math.min(1, (lit + 0.45) / 0.9)));
  };

  function Mesh({ polys, metal, dim = 0, children }: { polys: Poly[]; metal: Metal; dim?: number; children?: ReactNode }) {
    const depth = (p: Poly) => p.pts.reduce((s, q) => s + v.near(...q), 0) / p.pts.length;
    const seen = polys.filter((p) => v.near(...p.normal) > 1e-4).sort((a, b) => depth(a) - depth(b));
    return (
      <g strokeLinejoin="round" strokeLinecap="round">
        {seen.map((p, k) => {
          const color = shade(metal, p.normal, dim);
          const q = p.pts.map((x) => v.at(...x));
          return (
            <g key={k}>
              <path d={path(q)} fill={color} stroke={color} strokeWidth={0.7} />
              {p.ink.map(([a, b]) => <line key={`${a}${b}`} x1={q[a][0]} y1={q[a][1]} x2={q[b][0]} y2={q[b][1]} stroke={INK} strokeWidth={1.4} />)}
            </g>
          );
        })}
        {children}
      </g>
    );
  }

  /** A turned part. `profile` is its section, as [along the axis, radius], all the way round. */
  function Lathe({ axis = 'x', center = [0, 0, 0], profile, metal = 'steel', n = 90, dim, open = false }: { axis?: Axis; center?: V3; profile: P2[]; metal?: Metal; n?: number; /** Darker, for a face that would be nearly white. */ dim?: number; /** Leave the last end open, where it runs into the part next to it. */ open?: boolean }) {
    const s = Math.sign(area(profile));
    const polys: Poly[] = [];
    profile.forEach(([d0, r0], i) => {
      const [d1, r1] = profile[(i + 1) % profile.length];
      if ((r0 === 0 && r1 === 0) || (open && i === profile.length - 2)) return;
      const len = Math.hypot(d1 - d0, r1 - r0);
      const cuts = Math.max(1, Math.ceil(len / 14));
      const nd = (s * (r1 - r0)) / len;
      const nr = (-s * (d1 - d0)) / len;
      for (let c = 0; c < cuts; c++) {
        const mid = (t: number): P2 => [d0 + (d1 - d0) * t, r0 + (r1 - r0) * t];
        const [a, b] = [mid(c / cuts), mid((c + 1) / cuts)];
        const nrm = (k: number) => { const w = ((k + 0.5) / n) * 2 * Math.PI; return place(axis, [0, 0, 0], nr * Math.cos(w), nr * Math.sin(w), nd); };
        for (let k = 0; k < n; k++) {
          const pt = ([d, r]: P2, j: number) => { const w = (j / n) * 2 * Math.PI; return place(axis, center, r * Math.cos(w), r * Math.sin(w), d); };
          const normal = nrm(k);
          const ink: [number, number][] = [];
          if (c === 0 && r0 > 0) ink.push([0, 1]);
          if (c === cuts - 1 && r1 > 0 && !(open && i === profile.length - 3)) ink.push([2, 3]);
          // the edge of what you can see
          if (v.near(...nrm(k + 1)) <= 1e-4) ink.push([1, 2]);
          if (v.near(...nrm(k - 1)) <= 1e-4) ink.push([3, 0]);
          polys.push({ pts: [pt(a, k), pt(a, k + 1), pt(b, k + 1), pt(b, k)], normal, ink });
        }
      }
    });
    return <Mesh polys={polys} metal={metal} dim={dim} />;
  }

  /**
   * A part cut from an outline: a gear, plate, rod, or nut. `sections` are [along the axis, scale of the outline],
   * so a smaller scale at one end is a chamfer. Holes go straight through.
   */
  function Cut({ axis = 'x', center = [0, 0, 0], outline, sections, holes = [], metal = 'steel', smooth = false }: {
    axis?: Axis; center?: V3; outline: P2[]; sections: P2[]; holes?: P2[][]; metal?: Metal; /** No lines along the sides: for round outlines. */ smooth?: boolean;
  }) {
    const at = (p: P2, k: number, d: number) => place(axis, center, p[0] * k, p[1] * k, d);
    const polys: Poly[] = [];
    const wall = (o: P2[], secs: P2[], out: number, plain: boolean) => {
      const s = Math.sign(area(o)) * out;
      const side = (i: number, j: number): V3 => {
        const [a, b] = [o[(i + o.length) % o.length], o[(i + 1 + o.length) % o.length]];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const n: P2 = [(s * (b[1] - a[1])) / l, (-s * (b[0] - a[0])) / l];
        const slope = ((secs[j][1] - secs[j + 1][1]) * Math.abs(n[0] * a[0] + n[1] * a[1])) / (secs[j + 1][0] - secs[j][0]);
        return place(axis, [0, 0, 0], n[0], n[1], slope);
      };
      for (let j = 0; j + 1 < secs.length; j++) {
        const [[d0, k0], [d1, k1]] = [secs[j], secs[j + 1]];
        o.forEach((a, i) => {
          const b = o[(i + 1) % o.length];
          const ink: [number, number][] = [[0, 1], [2, 3]];
          if (!plain || v.near(...side(i + 1, j)) <= 1e-4) ink.push([1, 2]);
          if (!plain || v.near(...side(i - 1, j)) <= 1e-4) ink.push([3, 0]);
          polys.push({ pts: [at(a, k0, d0), at(b, k0, d0), at(b, k1, d1), at(a, k1, d1)], normal: side(i, j), ink });
        });
      }
    };
    wall(outline, sections, 1, smooth);
    const ends = [sections[0], sections[sections.length - 1]];
    for (const h of holes) wall(h, ends.map(([d]) => [d, 1] as P2), -1, true);
    const front = v.near(...place(axis, [0, 0, 0], 0, 0, 1)) > 0 ? ends[1] : ends[0];
    const loop = (o: P2[], k: number) => path(o.map((p) => v.at(...at(p, k, front[0]))));
    return (
      <Mesh polys={polys} metal={metal}>
        <path d={[loop(outline, front[1]), ...holes.map((h) => loop(h, 1))].join(' ')} fillRule="evenodd" fill={fill(metal, 'flat')} stroke={INK} strokeWidth={1.4} />
      </Mesh>
    );
  }
  return { Lathe, Cut };
}
