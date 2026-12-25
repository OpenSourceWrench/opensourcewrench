// Shared by every build's diagrams-src/: solid shapes in perspective, metal shading, and finished art.
//
// How a diagram with art is made:
//  1. A base component draws the parts with these shapes, with no words. It decides what goes where.
//  2. An image model repaints the base lightly, for the surfaces only. The result is saved as
//     diagrams-src/art/<id>.webp, with its settings in <id>.json, after checking that no part changed.
//  3. The diagram component puts the art behind its <Label>s and <Leader>s, which stay as text.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ReactNode } from 'react';

/** On every diagram: parts are drawn to be told apart, not to size. */
export const NOT_TO_SCALE = 'Not to scale. For order and orientation only.';
/** The strip under a drawing that holds the tag, so it never covers a part or a label. Add it to the drawing's height. */
export const TAG_HEIGHT = 32;
export function ScaleTag({ width, height }: { width: number; height: number }) {
  return (
    <g className="dg-nts">
      <line x1={10} y1={height + 4} x2={width - 10} y2={height + 4} stroke="#c9cdc8" strokeWidth={1} />
      <text x={width / 2} y={height + 23} textAnchor="middle" className="dg-nts-text">
        {NOT_TO_SCALE}
      </text>
    </g>
  );
}

export type V3 = [number, number, number];
type P2 = [number, number];

/** Reads finished art for one build: `export const Art = artFrom(import.meta.url)` in its kit. */
export const artFrom = (kitUrl: string) =>
  function Art({ id, x = 0, y = 0, width, height }: { id: string; x?: number; y?: number; width: number; height: number }) {
    const file = join(fileURLToPath(new URL('./art/', kitUrl)), `${id}.webp`);
    return <image href={`data:image/webp;base64,${readFileSync(file).toString('base64')}`} x={x} y={y} width={width} height={height} />;
  };

export const METALS = {
  steel: ['#f4f6f8', '#c3c9cf', '#7d858d'],
  aluminum: ['#fbfbfa', '#d9dcdc', '#a3a8a9'],
  iron: ['#9aa0a5', '#6a7076', '#3d4247'],
  black: ['#5a6066', '#30353a', '#15181b'],
  bronze: ['#f0dcae', '#cda565', '#8a6530'],
  copper: ['#f3c3a0', '#c97d4d', '#874a28'],
  blue: ['#7fb0e6', '#2a6db5', '#154677'],
  red: ['#ee8f7f', '#c8402b', '#7f2114'],
  paper: ['#fdf5dc', '#ecd9a4', '#b99b55'],
  rubber: ['#4a4e52', '#25282b', '#0f1113'],
} as const;
export type Metal = keyof typeof METALS;

/** Gradients for a base drawing. Put it first inside the <svg>. */
export function MetalDefs() {
  return (
    <defs>
      {Object.entries(METALS).map(([name, [light, mid, dark]]) => (
        <g key={name}>
          {/* round: across a cylinder. flat: over a face. */}
          <linearGradient id={`m-${name}-round`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mid} /><stop offset=".22" stopColor={light} /><stop offset=".6" stopColor={mid} /><stop offset="1" stopColor={dark} />
          </linearGradient>
          <linearGradient id={`m-${name}-flat`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={light} /><stop offset="1" stopColor={mid} />
          </linearGradient>
          <linearGradient id={`m-${name}-side`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mid} /><stop offset="1" stopColor={dark} />
          </linearGradient>
        </g>
      ))}
    </defs>
  );
}
export const fill = (metal: Metal, kind: 'round' | 'flat' | 'side') => `url(#m-${metal}-${kind})`;
const INK = { stroke: '#1d2327', strokeWidth: 1.6, strokeLinejoin: 'round' as const };

/** The <svg> for a base drawing: no words, white behind. Use the same size as the Art box in the diagram. */
export function Base({ width, height, children }: { width: number; height: number; children: ReactNode }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${width} ${height}`} width={width} height={height}>
      <MetalDefs />
      <rect width={width} height={height} fill="#fff" />
      {children}
    </svg>
  );
}

/** The outside edge around a set of points. */
export function outline(points: P2[]): P2[] {
  const ps = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: P2[]) => {
    const out: P2[] = [];
    for (const q of list) {
      while (out.length > 1) {
        const [a, b] = out.slice(-2);
        if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0) break;
        out.pop();
      }
      out.push(q);
    }
    return out.slice(0, -1);
  };
  return [...half(ps), ...half([...ps].reverse())];
}
export const path = (points: P2[]) => `M${points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L')} z`;

/**
 * A view: x is to the right, y is away from you, and z is up. `yaw` turns the scene and `tilt` looks down on it,
 * in degrees. Labels use the same view, so a leader always ends on its part: `const [x, y] = view.at(10, 0, 5)`.
 * Draw from back to front.
 */
export function view({ yaw = -30, tilt = 25, scale = 1, x: ox = 0, y: oy = 0 }: { yaw?: number; tilt?: number; scale?: number; x?: number; y?: number }) {
  const a = (yaw * Math.PI) / 180;
  const t = (tilt * Math.PI) / 180;
  const at = (x: number, y: number, z = 0): P2 => {
    const u = x * Math.cos(a) - y * Math.sin(a);
    const v = x * Math.sin(a) + y * Math.cos(a);
    return [ox + u * scale, oy - (v * Math.sin(t) + z * Math.cos(t)) * scale];
  };
  /** How near a point is to you. Bigger is nearer. */
  const near = (x: number, y: number, z = 0) => -(x * Math.sin(a) + y * Math.cos(a)) * Math.cos(t) + z * Math.sin(t);
  const circle = (axis: 'x' | 'y' | 'z', c: V3, r: (k: number) => number, n = 72): P2[] =>
    Array.from({ length: n }, (_x, k) => {
      const q = (k / n) * 2 * Math.PI;
      const p = Math.cos(q) * r(k);
      const s = Math.sin(q) * r(k);
      return axis === 'x' ? at(c[0], c[1] + p, c[2] + s) : axis === 'y' ? at(c[0] + p, c[1], c[2] + s) : at(c[0] + p, c[1] + s, c[2]);
    });

  /** A round part along an axis: shaft, disc, ring (with `bore`), or gear (with `teeth`). `from` and `to` are along the axis. */
  function Round({ axis = 'x', center = [0, 0, 0], from, to, r, bore = 0, teeth = 0, tooth = 4, metal = 'steel' }: {
    axis?: 'x' | 'y' | 'z'; center?: V3; from: number; to: number; r: number; bore?: number; teeth?: number; tooth?: number; metal?: Metal;
  }) {
    const i = { x: 0, y: 1, z: 2 }[axis];
    const end = (d: number): V3 => center.map((v, k) => (k === i ? v + d : v)) as V3;
    const [back, front] = near(...end(from)) < near(...end(to)) ? [from, to] : [to, from];
    const n = teeth ? teeth * 4 : 72;
    const rim = (k: number) => (teeth && k % 4 > 1 ? r - tooth : r);
    const face = circle(axis, end(front), rim, n);
    const rear = circle(axis, end(back), rim, n);
    const hole = bore ? circle(axis, end(front), () => bore) : [];
    return (
      <g>
        {teeth
          ? face.map((p, k) => <path key={k} d={path(outline([p, face[(k + 1) % n], rear[k], rear[(k + 1) % n]]))} fill={fill(metal, 'side')} stroke="#1d2327" strokeWidth={0.5} />)
          : <path d={path(outline([...face, ...rear]))} fill={fill(metal, 'round')} {...INK} />}
        <path d={path(face) + (bore ? ` ${path(hole)}` : '')} fillRule="evenodd" fill={fill(metal, 'flat')} {...INK} />
        {bore > 0 && <path d={path(hole)} fill="#2a2f33" fillOpacity={0.55} {...INK} />}
      </g>
    );
  }

  /** A box, from its center and its size in x, y, and z. */
  function Box({ center, size, metal = 'aluminum' }: { center: V3; size: V3; metal?: Metal }) {
    const c = (sx: number, sy: number, sz: number): V3 => [center[0] + (sx * size[0]) / 2, center[1] + (sy * size[1]) / 2, center[2] + (sz * size[2]) / 2];
    const faces: { mid: V3; corners: V3[]; kind: 'flat' | 'side' | 'round' }[] = [
      ...[-1, 1].map((s) => ({ mid: [s, 0, 0] as V3, corners: [c(s, -1, -1), c(s, 1, -1), c(s, 1, 1), c(s, -1, 1)], kind: 'side' as const })),
      ...[-1, 1].map((s) => ({ mid: [0, s, 0] as V3, corners: [c(-1, s, -1), c(1, s, -1), c(1, s, 1), c(-1, s, 1)], kind: 'round' as const })),
      ...[-1, 1].map((s) => ({ mid: [0, 0, s] as V3, corners: [c(-1, -1, s), c(1, -1, s), c(1, 1, s), c(-1, 1, s)], kind: 'flat' as const })),
    ].filter((f) => near(...f.mid) > 0.001);
    return <g>{faces.map((f, k) => <path key={k} d={path(f.corners.map((p) => at(...p)))} fill={fill(metal, f.kind)} {...INK} />)}</g>;
  }

  /** Any flat outline in space, such as a gasket or a plate. */
  function Face({ points, metal = 'steel', kind = 'flat' }: { points: V3[]; metal?: Metal; kind?: 'flat' | 'side' | 'round' }) {
    return <path d={path(points.map((p) => at(...p)))} fill={fill(metal, kind)} {...INK} />;
  }
  return { at, near, circle, Round, Box, Face };
}
