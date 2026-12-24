// More solid shapes for this guide's base drawings: extruded outlines, turned parts, nuts, and springs.
// They use the same view() as scripts/diagram-art.tsx, so labels still land on the parts.
import { useId, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { METALS, MetalDefs, outline, path, type Metal, type V3, type view } from '../../../scripts/diagram-art';

export type P2 = [number, number];
type View = ReturnType<typeof view>;
export type Axis = 'x' | 'y' | 'z';
const INK = '#1d2327';

/**
 * Shaded shapes drawn straight into a diagram, with no repaint. It gives the gradients their own IDs, because a page
 * can hold several diagrams, and drops the ones that aren't used.
 */
export function Shaded({ children }: { children: ReactNode }) {
  const uid = useId().replace(/:/g, '');
  // The <svg> only tells React that these are SVG shapes. It's taken off again.
  const markup = (n: ReactNode) => renderToStaticMarkup(<svg>{n}</svg>).slice('<svg>'.length, -'</svg>'.length);
  const body = markup(children);
  const used = new Set([...body.matchAll(/url\(#(m-\w+-\w+)\)/g)].map((m) => m[1]));
  const defs = markup(<MetalDefs />)
    .replace(/<linearGradient id="([^"]+)".*?<\/linearGradient>/g, (s, id) => (used.has(id) ? s : ''))
    .replace(/<g>\s*<\/g>/g, '');
  const html = ((used.size ? defs : '') + body).replace(/(id="|url\(#)m-/g, `$1${uid}m-`);
  return <g dangerouslySetInnerHTML={{ __html: html }} />;
}

/** The same metal fills, for the flat shapes in kit.tsx: `const m = useMetal()`, then `<m.Defs of={['steel-flat']} />` and `<R style={m.fill('steel-flat')} />`. */
export function useMetal() {
  const uid = useId().replace(/:/g, '');
  return {
    fill: (name: Fill) => ({ fill: `url(#${uid}${name})` }),
    Defs: ({ of }: { of: Fill[] }) => (
      <defs>
        {of.map((name) => {
          const [metal, kind] = name.split('-') as [Metal, 'flat' | 'round' | 'side'];
          const [light, mid, dark] = METALS[metal];
          const stops = kind === 'flat' ? [light, mid] : kind === 'side' ? [mid, dark] : [mid, light, mid, dark];
          return (
            <linearGradient key={name} id={`${uid}${name}`} x1="0" y1="0" x2={kind === 'flat' ? 1 : 0} y2="1">
              {stops.map((c, i) => <stop key={i} offset={i / (stops.length - 1)} stopColor={c} />)}
            </linearGradient>
          );
        })}
      </defs>
    ),
  };
}
type Fill = `${Metal}-${'flat' | 'round' | 'side'}`;

/** Points around a circle, in the plane across an axis. `n` of 6 gives a hex. */
export const ring = (c: P2, r: number, n = 48, from = 0, to = 360): P2[] => {
  const full = Math.abs(to - from) === 360;
  return Array.from({ length: full ? n : n + 1 }, (_x, k) => {
    const q = ((from + ((to - from) * k) / n) * Math.PI) / 180;
    return [c[0] + r * Math.cos(q), c[1] + r * Math.sin(q)];
  });
};
/** The convex outline around several circles, such as a crank web or a rod's beam. */
export const around = (...circles: [P2, number][]): P2[] => outline(circles.flatMap(([c, r]) => ring(c, r)));
export const box2 = (x0: number, y0: number, x1: number, y1: number, r = 0): P2[] =>
  r ? around(...([[x0 + r, y0 + r], [x1 - r, y0 + r], [x1 - r, y1 - r], [x0 + r, y1 - r]] as P2[]).map((c): [P2, number] => [c, r])) : [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
/** A gear's outline, with straight-sided teeth. `turn` is where the middle of the first tooth is, in degrees. */
export const gear = (c: P2, r: number, teeth: number, tooth: number, turn = 0): P2[] =>
  Array.from({ length: teeth }, (_x, k) => k).flatMap((k) => {
    const mid = turn + (k * 360) / teeth;
    const p = 360 / teeth;
    return ([[-0.29, r - tooth], [-0.13, r], [0.13, r], [0.29, r - tooth]] as P2[]).map(([d, rr]): P2 => {
      const q = ((mid + d * p) * Math.PI) / 180;
      return [c[0] + rr * Math.cos(q), c[1] + rr * Math.sin(q)];
    });
  });

const hex = (s: string) => [1, 3, 5].map((k) => parseInt(s.slice(k, k + 2), 16));

export function solids(v: View) {
  const D: V3 = [v.near(1, 0, 0), v.near(0, 1, 0), v.near(0, 0, 1)];
  const [ox, oy] = v.at(0, 0, 0);
  const [rx, ry] = v.at(1, 0, 0);
  const [bx, by] = v.at(0, 1, 0);
  const s = Math.hypot(v.at(0, 0, 1)[0] - ox, v.at(0, 0, 1)[1] - oy, rx - ox, ry - oy, bx - ox, by - oy) / Math.SQRT2;
  /** Light comes over your left shoulder. */
  const L = [0, 1, 2].map((i) => {
    const e = v.at(...([0, 1, 2].map((k) => (k === i ? 1 : 0)) as V3));
    return D[i] * 0.62 + (-(e[0] - ox) / s) * 0.35 + (-(e[1] - oy) / s) * 0.7;
  }) as V3;
  const len = Math.hypot(...L);
  const tone = (metal: Metal, n: V3) => {
    const t = Math.max(0, Math.min(1, 0.42 + (0.58 * (n[0] * L[0] + n[1] * L[1] + n[2] * L[2])) / len / (Math.hypot(...n) || 1)));
    const [light, mid, dark] = METALS[metal].map(hex);
    const [a, b, k] = t < 0.5 ? [dark, mid, t * 2] : [mid, light, (t - 0.5) * 2];
    return `#${a.map((x, i) => Math.round(x + (b[i] - x) * k).toString(16).padStart(2, '0')).join('')}`;
  };
  const put = (axis: Axis, [p, q]: P2, d: number): V3 => (axis === 'x' ? [d, p, q] : axis === 'y' ? [p, d, q] : [p, q, d]);
  const face = (n: V3) => v.near(...n) > 1e-6;
  const line = (a: V3, b: V3) => `M${v.at(...a).map((x) => x.toFixed(1))} L${v.at(...b).map((x) => x.toFixed(1))}`;

  type Quad = { z: number; d: string; fill: string; ink: string };
  const draw = (quads: Quad[], w: number) =>
    quads.sort((a, b) => a.z - b.z).map((q, k) => (
      <g key={k}>
        <path d={q.d} fill={q.fill} stroke={q.fill} strokeWidth={0.8} />
        {q.ink && <path d={q.ink} fill="none" stroke={INK} strokeWidth={w} strokeLinecap="round" />}
      </g>
    ));
  const mid = (ps: V3[]) => ps.reduce((sum, p) => sum + v.near(...p), 0) / ps.length;

  /** Any outline, straight along an axis. It can have notches. `holes` go into the near end. */
  function Prism({ axis = 'y', points, from, to, metal = 'steel', end = metal, holes = [], w = 1.6 }: {
    axis?: Axis; points: P2[]; from: number; to: number; metal?: Metal; end?: Metal; holes?: P2[][]; w?: number;
  }) {
    const area = points.reduce((sum, [x, y], k) => { const [x2, y2] = points[(k + 1) % points.length]; return sum + x * y2 - x2 * y; }, 0);
    const ps = area > 0 ? points : [...points].reverse();
    const n = ps.length;
    const normal = (k: number): P2 => { const [a, b] = [ps[k % n], ps[(k + 1) % n]]; return [b[1] - a[1], a[0] - b[0]]; };
    const seen = ps.map((_p, k) => face(put(axis, normal(k), 0)));
    const sharp = (k: number) => { const [a, b] = [normal((k + n - 1) % n), normal(k)]; return (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b) || 1) < 0.9; };
    const quads = ps.flatMap((p, k): Quad[] => {
      if (!seen[k]) return [];
      const q = ps[(k + 1) % n];
      const c = [put(axis, p, from), put(axis, q, from), put(axis, q, to), put(axis, p, to)];
      const ink = [line(c[0], c[1]), line(c[2], c[3])];
      if (sharp(k) || !seen[(k + n - 1) % n]) ink.push(line(c[0], c[3]));
      if (sharp((k + 1) % n) || !seen[(k + 1) % n]) ink.push(line(c[1], c[2]));
      return [{ z: mid(c), d: path(c.map((x) => v.at(...x))), fill: tone(metal, put(axis, normal(k), 0)), ink: ink.join(' ') }];
    });
    const front = face(put(axis, [0, 0], 1)) ? Math.max(from, to) : Math.min(from, to);
    const cap = put(axis, [0, 0], front === Math.max(from, to) ? 1 : -1);
    const flat = (qs: P2[]) => path(qs.map((q) => v.at(...put(axis, q, front))));
    return (
      <g>
        {draw(quads, w)}
        {holes.map((h, k) => <path key={k} d={flat(h)} fill="#2a2f33" stroke={INK} strokeWidth={w} />)}
        {face(cap) && <path d={[ps, ...holes].map(flat).join(' ')} fillRule="evenodd" fill={tone(end, cap)} stroke={INK} strokeWidth={w} strokeLinejoin="round" />}
      </g>
    );
  }

  /**
   * A turned part. `profile` is a closed outline of [radius, along the axis]. With `half`, the near half is cut away
   * (for the x and z axes), and `cut` colors the cut faces.
   */
  function Turn({ axis = 'z', center = [0, 0, 0], profile, metal = 'steel', cut = metal, half = false, n = 56, w = 1.4 }: {
    axis?: Axis; center?: V3; profile: P2[]; metal?: Metal; cut?: Metal; half?: boolean; n?: number; w?: number;
  }) {
    const area = profile.reduce((sum, [x, y], k) => { const [x2, y2] = profile[(k + 1) % profile.length]; return sum + x * y2 - x2 * y; }, 0);
    const ps = area > 0 ? profile : [...profile].reverse();
    const m = ps.length;
    const at = (r: number, h: number, q: number): V3 => {
      const [c1, c2] = [r * Math.cos(q), r * Math.sin(q)];
      const p: V3 = axis === 'z' ? [c1, c2, h] : axis === 'x' ? [h, c2, c1] : [c1, h, c2];
      return p.map((x, i) => x + center[i]) as V3;
    };
    const dir = (r: number, h: number, q: number) => at(r, h, q).map((x, i) => x - center[i]) as V3;
    const steps = half ? n / 2 : n;
    const angle = (k: number) => (k / n) * 2 * Math.PI;
    const normal = (j: number): P2 => { const [a, b] = [ps[j], ps[(j + 1) % m]]; return [b[1] - a[1], a[0] - b[0]]; };
    const sharp = (j: number) => { const [a, b] = [normal((j + m - 1) % m), normal(j)]; return (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b) || 1) < 0.9; };
    const quads: Quad[] = [];
    for (let j = 0; j < m; j++) {
      const [a, b] = [ps[j], ps[(j + 1) % m]];
      const nj = normal(j);
      if (a[0] < 0.01 && b[0] < 0.01) continue;
      const nk = (k: number) => dir(nj[0], nj[1], angle(k + 0.5));
      for (let k = 0; k < steps; k++) {
        if (!face(nk(k))) continue;
        const [q0, q1] = [angle(k), angle(k + 1)];
        const c = [at(a[0], a[1], q0), at(b[0], b[1], q0), at(b[0], b[1], q1), at(a[0], a[1], q1)];
        const ink: string[] = [];
        if (sharp(j) && a[0] > 0.01) ink.push(line(c[0], c[3]));
        if (sharp((j + 1) % m) && b[0] > 0.01) ink.push(line(c[1], c[2]));
        if (!half || k > 0) if (!face(nk(k - 1))) ink.push(line(c[0], c[1]));
        if (!half || k < steps - 1) if (!face(nk(k + 1))) ink.push(line(c[2], c[3]));
        quads.push({ z: mid(c), d: path(c.map((x) => v.at(...x))), fill: tone(metal, nk(k)), ink: ink.join(' ') });
      }
    }
    return (
      <g>
        {draw(quads, w)}
        {half && [0, Math.PI].map((q) => {
          const c = ps.map(([r, h]) => v.at(...at(r, h, q)));
          // No line down the middle of a solid part, where its two cut faces meet.
          const ink = ps.map(([r], k) => (r < 0.01 && ps[(k + 1) % m][0] < 0.01 ? '' : `M${c[k].join()} L${c[(k + 1) % m].join()}`)).join(' ');
          return <g key={q}><path d={path(c)} fill={tone(cut, [0, -1, 0])} stroke={tone(cut, [0, -1, 0])} /><path d={ink} fill="none" stroke={INK} strokeWidth={w} strokeLinecap="round" /></g>;
        })}
      </g>
    );
  }

  const Hex = ({ axis = 'x', c = [0, 0], r, from, to, metal = 'steel', bore = 0, turn = 0 }: { axis?: Axis; c?: P2; r: number; from: number; to: number; metal?: Metal; bore?: number; turn?: number }) =>
    <Prism axis={axis} points={ring(c, r, 6, turn, turn + 360)} from={from} to={to} metal={metal} holes={bore ? [ring(c, bore)] : []} />;

  /** A coil spring. Draw it over the art, because a repaint can change the number of coils. */
  function Spring({ axis = 'z', center, r, from, to, coils, wire = 4 }: { axis?: Axis; center: V3; r: number; from: number; to: number; coils: number; wire?: number }) {
    const n = 28;
    const pts = Array.from({ length: coils * n + 1 }, (_x, k): V3 => {
      const q = (k / n) * 2 * Math.PI;
      const d = from + ((to - from) * k) / (coils * n);
      const p = put(axis, [r * Math.cos(q), r * Math.sin(q)], d);
      return p.map((x, i) => x + center[i]) as V3;
    });
    // Far halves of the coils first, then the near halves over them.
    const runs = (near: boolean) => {
      let d = '';
      let open = false;
      pts.forEach((p, k) => {
        const q = (k / n) * 2 * Math.PI;
        const off = put(axis, [Math.cos(q), Math.sin(q)], 0);
        const on = v.near(...off) >= -0.05 === near;
        if (on) d += `${open ? 'L' : 'M'}${v.at(...p).map((x) => x.toFixed(1))} `;
        open = on;
      });
      return d;
    };
    return (
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={runs(false)} stroke={INK} strokeWidth={wire + 1.8} />
        <path d={runs(false)} stroke="#868e95" strokeWidth={wire} />
        <path d={runs(true)} stroke={INK} strokeWidth={wire + 1.8} />
        <path d={runs(true)} stroke="#b9c0c6" strokeWidth={wire} />
        <path d={runs(true)} stroke="#eef1f3" strokeWidth={wire * 0.35} />
      </g>
    );
  }

  /** An outline with no fill: ghosts, dashed parts, and marks on a face. */
  const Trace = ({ points, className, closed = true, style }: { points: V3[]; className?: string; closed?: boolean; style?: React.CSSProperties }) => {
    const d = path(points.map((p) => v.at(...p)));
    return <path d={closed ? d : d.replace(/ z$/, '')} className={className} style={style} />;
  };
  return { Prism, Turn, Hex, Spring, Trace, tone, put };
}
