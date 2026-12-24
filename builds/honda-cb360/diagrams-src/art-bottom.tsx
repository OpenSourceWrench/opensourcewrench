// Base drawings for the bottom-end diagrams, and where each part is, for the labels. No words here.
import type { ReactNode } from 'react';
import { Base, view, type V3 } from '../../../scripts/diagram-art';
import { ring, solids, teeth } from './solid';

type P2 = [number, number];
/** Points along an arc, in degrees from the first direction. */
const arc = (cx: number, cy: number, r: number, from: number, to: number, n = 24): P2[] =>
  Array.from({ length: n + 1 }, (_x, i) => { const a = ((from + ((to - from) * i) / n) * Math.PI) / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });

// ---- crank-bearings: x is along the crank, from its left end to its right end.
export const CRANK = { width: 760, height: 330 };
export const crankView = view({ yaw: -30, tilt: 14, scale: 1, x: 34, y: 142 });
export const BEARINGS: { x: number; r: number; half: number; kind: 'ball' | 'needle' }[] = [
  { x: 84, r: 46, half: 14, kind: 'ball' },
  { x: 312, r: 38, half: 19, kind: 'needle' },
  { x: 466, r: 38, half: 19, kind: 'needle' },
  { x: 686, r: 46, half: 14, kind: 'ball' },
];
export const CAM_SPROCKET_X = 389;
export const RODS = [{ x: 204, pin: 26 }, { x: 576, pin: -26 }];
export const ROD_TOP = 126;

export function CrankBearingsBase() {
  const { Lathe, Cut } = solids(crankView);
  const Shaft = ({ from, to, r = 15 }: { from: number; to: number; r?: number }) => <Lathe profile={[[from, 0], [from, r], [to, r], [to, 0]]} />;
  const Bearing = ({ x, r, half, kind }: (typeof BEARINGS)[number]) => {
    const rollers = kind === 'ball' ? 10 : 18;
    const track = kind === 'ball' ? 30 : 26;
    return (
      <g>
        <Lathe profile={[[x - half, 0], [x - half, r], [x + half - 5, r], [x + half - 5, 0]]} metal={kind === 'ball' ? 'steel' : 'bronze'} />
        <Lathe profile={[[x - half, r - 7], [x - half, r], [x + half, r], [x + half, r - 7]]} metal={kind === 'ball' ? 'steel' : 'bronze'} />
        <Lathe profile={[[x + half - 5.2, 16], [x + half - 5.2, r - 7], [x + half - 5, r - 7], [x + half - 5, 16]]} metal="iron" />
        {Array.from({ length: rollers }, (_x, i) => {
          const a = (i / rollers) * 2 * Math.PI;
          const c: V3 = [x + half - 4, track * Math.cos(a), track * Math.sin(a)];
          if (kind === 'needle') return <Lathe key={i} center={c} profile={[[-1, 0], [-1, 3.4], [3, 3.4], [3, 0]]} n={20} />;
          const [px, py] = crankView.at(...c);
          return <g key={i}><circle cx={px} cy={py} r={7} fill="#7d858d" stroke="#1d2327" strokeWidth={1.2} /><circle cx={px - 1.5} cy={py - 2} r={3.4} fill="#f4f6f8" /></g>;
        })}
        <Lathe profile={[[x + half - 6, 14], [x + half - 6, kind === 'ball' ? 21 : 19], [x + half, kind === 'ball' ? 21 : 19], [x + half, 14]]} />
      </g>
    );
  };
  const Web = ({ x }: { x: number }) => <Lathe profile={[[x - 11, 0], [x - 11, 55], [x - 8, 58], [x + 8, 58], [x + 11, 55], [x + 11, 0]]} metal="iron" />;
  const Rod = ({ x, pin }: { x: number; pin: number }) => {
    const top = ROD_TOP - pin;
    const shape: P2[] = [...arc(0, 0, 25, 112, 428, 40), ...arc(0, top, 15, -56, 236, 26)];
    return <Cut center={[x, 0, pin]} outline={shape} holes={[ring(8.5, 0, top, 30)]} sections={[[-7, 1], [7, 1]]} smooth />;
  };
  const [ballL, needleL, needleR, ballR] = BEARINGS;
  const Throw = ({ x, pin }: { x: number; pin: number }) => (
    <g>
      <Web x={x - 40} />
      <Lathe center={[x, 0, pin]} profile={[[-30, 0], [-30, 13], [0, 13], [0, 0]]} />
      <Rod x={x} pin={pin} />
      <Lathe center={[x, 0, pin]} profile={[[6, 0], [6, 13], [30, 13], [30, 0]]} />
      <Web x={x + 40} />
    </g>
  );
  return (
    <Base {...CRANK}>
      <Lathe profile={[[0, 0], [0, 9], [34, 14], [60, 14], [60, 0]]} />
      <Shaft from={60} to={ballL.x - 12} />
      <Bearing {...ballL} />
      <Shaft from={ballL.x + 10} to={RODS[0].x - 50} />
      <Throw {...RODS[0]} />
      <Shaft from={RODS[0].x + 51} to={needleL.x - 16} />
      <Bearing {...needleL} />
      <Shaft from={needleL.x + 16} to={CAM_SPROCKET_X - 9} />
      <Cut center={[CAM_SPROCKET_X, 0, 0]} outline={teeth(16, 35, 8)} sections={[[-7, 1], [7, 1]]} />
      <Shaft from={CAM_SPROCKET_X + 6} to={needleR.x - 16} />
      <Bearing {...needleR} />
      <Shaft from={needleR.x + 16} to={RODS[1].x - 50} />
      <Throw {...RODS[1]} />
      <Shaft from={RODS[1].x + 51} to={ballR.x - 12} />
      <Bearing {...ballR} />
      <Shaft from={ballR.x + 10} to={ballR.x + 84} />
    </Base>
  );
}

/** The tapered left end, drawn over the art so the taper is always there. */
export function CrankLeftEnd() {
  const { Lathe } = solids(crankView);
  return <Lathe n={36} open profile={[[0, 0], [0, 9], [34, 14], [43, 14], [43, 0]]} />;
}

// ---- cam-chain-parts: seen from the side, x across, z up. y is away from you.
export const CHAIN = { width: 640, height: 420 };
export const chainView = view({ yaw: -10, tilt: 10, scale: 1, x: 320, y: 420 });
/** Old page positions, so every part stays where it was: [across, down] to the scene. */
export const cp = (x: number, y: number, depth = 0): V3 => [x - 320, depth, 420 - y];
export const CAM = { x: 320, y: 104, r: 42 };
export const CRANK_SPROCKET = { x: 320, y: 326, r: 24 };
/** A bar that follows a line, `w` wide: for the slipper, the guide, and the arm. */
const bar = (line: P2[], w: number | ((t: number) => number)): P2[] => {
  const side = (s: number) => line.map(([x, y], i): P2 => {
    const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const h = (typeof w === 'number' ? w : w(i / (line.length - 1))) / 2;
    return [x + (s * h * (a[1] - b[1])) / l, y + (s * h * (b[0] - a[0])) / l];
  });
  return [...side(1), ...side(-1).reverse()];
};
const bezier = (p: P2[], n = 26): P2[] =>
  Array.from({ length: n + 1 }, (_x, i) => {
    let q = p;
    while (q.length > 1) q = q.slice(1).map((b, k): P2 => [q[k][0] + ((b[0] - q[k][0]) * i) / n, q[k][1] + ((b[1] - q[k][1]) * i) / n]);
    return q[0];
  });
const flat = (points: P2[]): P2[] => points.map(([x, y]) => [x - 320, 420 - y]);
export const ARM: P2[] = [...bezier([[370, 334], [362, 372], [336, 384], [306, 384]]), ...bezier([[306, 384], [264, 384], [246, 366], [230, 348]]).slice(1)];

/** A square bar from `a` to `b`. */
function Slanted({ a, b, r, metal }: { a: P2; b: P2; r: number; metal: 'steel' | 'iron' }) {
  const { Cut } = solids(chainView);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [nx, ny] = [(-r * (b[1] - a[1])) / l, (r * (b[0] - a[0])) / l];
  return <Cut axis="y" outline={flat([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]])} sections={[[-r, 1], [r, 1]]} metal={metal} />;
}
/** The push bar, along its own slope from the arm down to the front. It's drawn over the art too, so it stays plain. */
export const PushBar = () => <Slanted a={[235, 352]} b={[176, 411]} r={7} metal="steel" />;

export function CamChainBase() {
  const { Lathe, Cut } = solids(chainView);
  const Plate = ({ points, from = -8, to = 8, metal = 'steel', smooth = true, holes }: { points: P2[]; from?: number; to?: number; metal?: 'steel' | 'aluminum' | 'iron' | 'blue' | 'bronze' | 'black'; smooth?: boolean; holes?: P2[][] }) => (
    <Cut axis="y" outline={flat(points)} sections={[[from, 1], [to, 1]]} metal={metal} smooth={smooth} holes={holes?.map(flat)} />
  );
  const box = (x: number, y: number, w: number, h: number): P2[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  return (
    <Base {...CHAIN}>
      <Cut axis="y" center={cp(CAM.x, CAM.y)} outline={teeth(32, CAM.r, 6)} sections={[[-4, 1], [4, 1]]} holes={[ring(12)]} />
      <Cut axis="y" center={cp(CRANK_SPROCKET.x, CRANK_SPROCKET.y)} outline={teeth(16, CRANK_SPROCKET.r, 6)} sections={[[-4, 1], [4, 1]]} />
      <Lathe axis="y" center={cp(CRANK_SPROCKET.x, CRANK_SPROCKET.y)} profile={[[-16, 0], [-16, 9], [-4, 9], [-4, 0]]} />
      <Plate points={bar(bezier([[258, 146], [266, 180], [272, 250], [277, 300]]), 11)} metal="black" />
      <Plate points={ARM.length ? bar(ARM, 10) : []} metal="steel" />
      <Plate points={box(358, 312, 26, 20)} from={-11} to={11} metal="bronze" smooth={false} />
      <Plate points={bar(bezier([[377, 96], [350, 190], [354, 250], [370, 318]]), 8)} metal="black" />
      <Plate points={box(364, 82, 36, 24)} from={-12} to={12} metal="blue" smooth={false} />
      <PushBar />
      <Slanted a={[166, 354]} b={[192, 380]} r={6} metal="iron" />
      <Slanted a={[158, 346]} b={[169, 357]} r={12} metal="iron" />
    </Base>
  );
}

// ---- clutch-stack: x is along the mainshaft, from inside to outside.
export const CLUTCH = { width: 760, height: 320 };
export const clutchView = view({ yaw: -20, tilt: 13, scale: 1, x: 40, y: 116 });
/** Where each part is along the shaft. */
export const CLUTCH_X = { outer: 30, plateA: 118, stop: 143, center: 192, disc: 254, snap: 538, lifter: 578, pressure: 644, springs: 696 };
/** Eight friction discs and seven plates B, one after the other, starting and ending with a disc. */
export const DISC_STEP = 17.5;
export const DISCS = Array.from({ length: 15 }, (_x, i) => ({ x: CLUTCH_X.disc + i * DISC_STEP, friction: i % 2 === 0, r: i % 2 === 0 ? 84 : 78 }));

export function ClutchDiscs() {
  const { Round } = clutchView;
  return <g>{DISCS.map((d) => <Round key={d.x} from={d.x} to={d.x + (d.friction ? 7 : 5)} r={d.r} bore={58} metal={d.friction ? 'bronze' : 'steel'} />)}</g>;
}
export function ClutchBase() {
  const { Lathe, Cut } = solids(clutchView);
  const c = CLUTCH_X;
  const coil = (z: number): ReactNode => {
    const pts = Array.from({ length: 6 * 24 + 1 }, (_x, i) => { const a = (i / 24) * 2 * Math.PI; return clutchView.at(c.springs + i * 0.36, 11 * Math.sin(a), z + 11 * Math.cos(a)); });
    const d = `M${pts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' L')}`;
    return <g key={z} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke="#1d2327" strokeWidth={6} /><path d={d} stroke="#aeb6bd" strokeWidth={3.4} /></g>;
  };
  return (
    <Base {...CLUTCH}>
      <Lathe profile={[[c.outer - 30, 0], [c.outer - 30, 96], [c.outer + 34, 96], [c.outer + 34, 88], [c.outer - 20, 88], [c.outer - 20, 0]]} metal="aluminum" />
      <Lathe profile={[[c.plateA - 5, 50], [c.plateA - 5, 76], [c.plateA - 1, 76], [c.plateA + 5, 69], [c.plateA + 5, 50]]} />
      <Lathe profile={[[c.stop - 2.5, 50], [c.stop - 2.5, 57], [c.stop + 2.5, 57], [c.stop + 2.5, 50]]} metal="black" />
      <Cut center={[c.center, 0, 0]} outline={teeth(30, 58, 5)} sections={[[-20, 1], [20, 1]]} holes={[ring(14)]} metal="aluminum" />
      {/* the discs and plates B are drawn over the art: see ClutchDiscs */}
      <Lathe profile={[[c.snap - 2.5, 15], [c.snap - 2.5, 21], [c.snap + 2.5, 21], [c.snap + 2.5, 15]]} metal="iron" />
      <Lathe profile={[[c.lifter - 9, 0], [c.lifter - 9, 12], [c.lifter + 9, 12], [c.lifter + 9, 0]]} metal="blue" />
      <Lathe profile={[[c.pressure - 8, 0], [c.pressure - 8, 82], [c.pressure - 5, 85], [c.pressure + 5, 85], [c.pressure + 8, 82], [c.pressure + 8, 0]]} metal="aluminum" />
      {[48, -48].map(coil)}
    </Base>
  );
}

// ---- oil-filter-rotor: x is along the crank, outward from its right end.
export const FILTER = { width: 740, height: 290 };
export const filterView = view({ yaw: -28, tilt: 13, scale: 1, x: 26, y: 96 });
export const FILTER_X = { gear: 92, rotor: 242, washer: 382, nut: 440, oring: 536, cap: 590, snap: 700 };

export function OilFilterBase() {
  const { Lathe, Cut } = solids(filterView);
  const x = FILTER_X;
  return (
    <Base {...FILTER}>
      <Lathe profile={[[0, 0], [0, 15], [x.gear - 13, 15], [x.gear - 13, 0]]} />
      <Cut center={[x.gear, 0, 0]} outline={teeth(30, 66, 8)} sections={[[-17, 0.76], [-1, 1], [15, 1]]} holes={[ring(15.5)]} />
      <Lathe profile={[[x.rotor - 22, 15], [x.rotor - 22, 80], [x.rotor + 40, 80], [x.rotor + 40, 71], [x.rotor - 14, 71], [x.rotor - 14, 15]]} metal="aluminum" />
      <Lathe profile={[[x.washer - 2, 15], [x.washer - 2, 29], [x.washer + 2, 29], [x.washer + 2, 15]]} />
      {/* the lock nut is drawn over the art: see LockNut */}
      <Lathe profile={[[x.oring - 3, 66], [x.oring, 63], [x.oring + 3, 66], [x.oring, 69]]} metal="black" />
      <Lathe profile={[[x.cap - 8, 0], [x.cap - 8, 70], [x.cap + 8, 70], [x.cap + 8, 0]]} metal="aluminum" />
      <Lathe profile={[[x.snap - 2.5, 68], [x.snap - 2.5, 77], [x.snap + 2.5, 77], [x.snap + 2.5, 68]]} metal="iron" />
    </Base>
  );
}

/**
 * The lock nut, drawn plain. It takes its own wrench, and the guide doesn't say which part "toward the filter" means,
 * so neither its shape nor its chamfer shows one.
 */
export function LockNut() {
  const { Lathe } = solids(filterView);
  const x = FILTER_X.nut;
  return <Lathe n={40} profile={[[x - 15, 13], [x - 15, 28], [x + 15, 28], [x + 15, 13]]} />;
}
