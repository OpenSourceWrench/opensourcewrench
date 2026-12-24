// The base drawings behind the diagrams, and where each part sits, so labels land on it.
// See scripts/diagram-art.tsx. They have no words.
import type { ReactNode } from 'react';
import { Base, fill, outline, path, view, type Metal, type V3 } from '../../../scripts/diagram-art';

type View = ReturnType<typeof view>;
const INK = { stroke: '#1d2327', strokeWidth: 1.6, strokeLinejoin: 'round' as const };

/** A six-sided bolt head standing up from z, with a round flange under it. */
function BoltHead({ v, x, y, z, r = 15 }: { v: View; x: number; y: number; z: number; r?: number }) {
  const { Round, circle } = v;
  const top = circle('z', [x, y, z + 13], () => r, 6);
  return (
    <g>
      <Round axis="z" center={[x, y, 0]} from={z} to={z + 4} r={r + 3} />
      <path d={path(outline([...top, ...circle('z', [x, y, z + 4], () => r, 6)]))} fill={fill('steel', 'side')} {...INK} />
      <path d={path(top)} fill={fill('steel', 'flat')} {...INK} />
    </g>
  );
}

// ---- engine-layout: the block, with the valves lifted out above their cylinders. x runs from the front to the flywheel end.
export const LAYOUT = { width: 640, height: 370 };
export const layoutView = view({ yaw: 13, tilt: 36, scale: 1.04, x: 326, y: 188 });
export const BORE_X = [-159, -53, 53, 159];
/** The two valves of each cylinder, front to back, along the crank. */
export const VALVE_X = BORE_X.flatMap((x) => [x - 24, x + 24]);
export const VALVE_TOP = 134;
export const PULLEY = { x: -266, z: -72, r: 48 };

function Valve({ v, x }: { v: View; x: number }) {
  const { Round, circle } = v;
  const c: V3 = [x, 0, 0];
  return (
    <g>
      <Round axis="z" center={c} from={58} to={62} r={19} />
      <path d={path(outline([...circle('z', [x, 0, 62], () => 17), ...circle('z', [x, 0, 76], () => 5)]))} fill={fill('steel', 'side')} {...INK} />
      <Round axis="z" center={c} from={74} to={VALVE_TOP} r={5} />
    </g>
  );
}

export function EngineLayoutBase() {
  const { Round, Box } = layoutView;
  const crank: V3 = [0, 0, PULLEY.z];
  return (
    <Base {...LAYOUT}>
      <Round center={crank} from={226} to={250} r={92} />
      <Box center={[0, 0, -62]} size={[444, 122, 124]} metal="iron" />
      {[...BORE_X].reverse().map((x) => <Round key={x} axis="z" center={[x, 0, 0]} from={0} to={2} r={46} bore={40} />)}
      {[...VALVE_X].reverse().map((x) => <Valve key={x} v={layoutView} x={x} />)}
      <Round center={crank} from={-238} to={-222} r={18} />
      <Round center={crank} from={PULLEY.x + 23} to={PULLEY.x + 31} r={PULLEY.r} metal="black" />
      <Round center={crank} from={PULLEY.x + 8} to={PULLEY.x + 23} r={PULLEY.r - 13} metal="black" />
      <Round center={crank} from={PULLEY.x} to={PULLEY.x + 8} r={PULLEY.r} metal="black" />
      <Round center={crank} from={PULLEY.x - 8} to={PULLEY.x} r={13} />
    </Base>
  );
}

// ---- main-caps: the block upside down, with the crank in it. z points to the bottom of the engine.
export const CAPS = { width: 640, height: 270 };
export const capsView = view({ yaw: 5, tilt: 58, scale: 1.03, x: 324, y: 126 });
export const CAP_X = [-222, -111, 0, 111, 222];
export const CAP = { half: 21, top: 34, bolt: 56 };

export function MainCapsBase() {
  const { Round, Box, Face } = capsView;
  // The throws of a four: No. 1 and No. 4 together, No. 2 and No. 3 opposite.
  const throws = [1, -1, -1, 1];
  const Cap = ({ x }: { x: number }) => (
    <g>
      <Box center={[x, 0, CAP.top / 2]} size={[CAP.half * 2, 154, CAP.top]} metal="steel" />
      {[1, -1].map((s) => <BoltHead key={s} v={capsView} x={x} y={s * CAP.bolt} z={CAP.top} r={14} />)}
    </g>
  );
  const Bay = ({ i }: { i: number }) => {
    const mid = (CAP_X[i] + CAP_X[i + 1]) / 2;
    const s = throws[i];
    const Web = ({ x }: { x: number }) => <Box center={[x, s * 12, 0]} size={[13, 74, 30]} metal="steel" />;
    return (
      <g>
        <Round center={[mid, 0, 0]} from={18} to={36} r={15} />
        <Web x={mid + 20} />
        <Round center={[mid, s * 28, 0]} from={-15} to={15} r={14} />
        <Web x={mid - 20} />
        <Round center={[mid, 0, 0]} from={-36} to={-26} r={15} />
      </g>
    );
  };
  return (
    <Base {...CAPS}>
      <Round from={270} to={290} r={34} />
      <Box center={[0, 0, -26]} size={[540, 190, 52]} metal="iron" />
      <Face points={[[-250, -60, 0], [250, -60, 0], [250, 60, 0], [-250, 60, 0]]} metal="black" />
      <Round from={246} to={272} r={20} />
      {[4, 3, 2, 1, 0].map((i) => (
        <g key={i}>
          <Cap x={CAP_X[i]} />
          {i > 0 && <Bay i={i - 1} />}
        </g>
      ))}
      <Round from={-300} to={-242} r={18} />
    </Base>
  );
}

// ---- head-bolts: the head on the block, from above.
export const HEAD = { width: 640, height: 270 };
export const headView = view({ yaw: 3, tilt: 60, scale: 1.04, x: 321, y: 132 });
export const HEAD_TOP = 46;
export const HEAD_COLS = [-210, -105, 0, 105, 210];
export const HEAD_EDGE_COLS = [-157.5, -52.5, 52.5, 157.5];
/** The three rows, and then the edge row. */
export const HEAD_ROW_Y = [74, 20, -34, -78];

export function HeadBoltsBase() {
  const { Box } = headView;
  return (
    <Base {...HEAD}>
      <Box center={[0, 0, -30]} size={[520, 212, 44]} metal="iron" />
      <Box center={[0, 0, -4]} size={[520, 212, 8]} metal="black" />
      <Box center={[0, 0, HEAD_TOP / 2]} size={[520, 212, HEAD_TOP]} metal="aluminum" />
      {HEAD_ROW_Y.map((y, r) => (r < 3 ? HEAD_COLS : HEAD_EDGE_COLS).map((x) => <BoltHead key={`${r}-${x}`} v={headView} x={x} y={y} z={HEAD_TOP} r={16} />))}
    </Base>
  );
}

// ---- timing-marks: the gears from the front. x is to the right, and z is up. Every gear's front face is at y = 0.
export const TIMING = { width: 640, height: 430 };
export const timingView = view({ yaw: 13, tilt: 12, scale: 1.1, x: 300, y: 215 });
const MODULE = 5;
export type GearSpec = { x: number; z: number; r: number };
export const GEARS = {
  crank: { x: -150, z: -88, r: 70 },
  idler: { x: -80, z: 33, r: 70 },
  camshaft: { x: 70, z: 88, r: 90 },
  pump: { x: 177, z: -18, r: 60 },
} satisfies Record<string, GearSpec>;
/** The direction from one gear to another, in degrees, counterclockwise from the right. */
export const toward = (a: GearSpec, b: GearSpec) => (Math.atan2(b.z - a.z, b.x - a.x) * 180) / Math.PI;
export const onGear = (g: GearSpec, deg: number, r: number): [number, number] => {
  const q = (deg * Math.PI) / 180;
  return timingView.at(g.x + Math.cos(q) * r, 0, g.z + Math.sin(q) * r);
};

/** A gear's outline, with a tooth (or a gap) pointing at `deg`. The pitch circle is r. */
function gearPoints(g: GearSpec, deg: number, gap: boolean, y: number) {
  const n = (2 * g.r) / MODULE;
  const step = 360 / n;
  // Half widths of a tooth, as a part of one step: at the root, on the pitch circle, and at the tip.
  const shape: [number, number][] = [[-0.36, -5.6], [-0.235, 0], [-0.12, 4.4], [0.12, 4.4], [0.235, 0], [0.36, -5.6]];
  return Array.from({ length: n }, (_x, i) =>
    shape.map(([w, d]) => {
      const q = ((deg + (i + (gap ? 0.5 : 0) + w) * step) * Math.PI) / 180;
      return timingView.at(g.x + Math.cos(q) * (g.r + d), y, g.z + Math.sin(q) * (g.r + d));
    }),
  ).flat();
}

export function TimingMarksBase() {
  const { crank, idler, camshaft, pump } = GEARS;
  const { Round } = timingView;
  // Each gear is turned so that a tooth sits in a gap where it meets the one before.
  const idlerTooth = toward(idler, crank);
  const idlerStep = (360 * MODULE) / (2 * idler.r);
  const camStep = (360 * MODULE) / (2 * camshaft.r);
  // How far the idler's nearest tooth is from the line to the camshaft gear, as a part of one tooth step.
  const off = (toward(idler, camshaft) - idlerTooth) / idlerStep;
  const camDeg = toward(camshaft, idler) + (off - Math.round(off)) * camStep;
  const pumpStep = (360 * MODULE) / (2 * pump.r);
  const camOff = (toward(camshaft, pump) - camDeg) / camStep - 0.5;
  const pumpDeg = toward(pump, camshaft) + (camOff - Math.round(camOff)) * pumpStep;
  const all: { g: GearSpec; deg: number; gap: boolean }[] = [
    { g: camshaft, deg: camDeg, gap: true },
    { g: idler, deg: idlerTooth, gap: false },
    { g: pump, deg: pumpDeg, gap: true },
    { g: crank, deg: toward(crank, idler), gap: true },
  ];
  return (
    <Base {...TIMING}>
      {all.map(({ g, deg, gap }, k) => {
        const front = gearPoints(g, deg, gap, 0);
        const back = gearPoints(g, deg, gap, 26);
        return (
          <g key={k}>
            {front.map((p, i) => {
              const j = (i + 1) % front.length;
              return <path key={i} d={path(outline([p, front[j], back[i], back[j]]))} fill={fill('iron', 'side')} stroke="#1d2327" strokeWidth={0.5} />;
            })}
          </g>
        );
      })}
      {all.map(({ g, deg, gap }, k) => (
        <g key={k}>
          <path d={path(gearPoints(g, deg, gap, 0))} fill={fill('steel', 'flat')} {...INK} />
          <Round axis="y" center={[g.x, 0, g.z]} from={-14} to={0} r={18} />
        </g>
      ))}
    </Base>
  );
}

// ---- valve-adjust: the eight valves standing in the head, with their springs.
export const ROW = { width: 640, height: 130 };
export const rowView = view({ yaw: 0, tilt: 24, scale: 1, x: 320, y: 92 });
export const ROW_X = [0, 1, 2, 3].flatMap((c) => [-240 + c * 150 - 31 + 15, -240 + c * 150 + 31 + 15]);
export const SPRING = { r: 19, top: 62 };

/** A coil spring standing up at x: the far half of each turn, what's inside it, and then the near half. */
function Spring({ x, from, to, r, turns = 4, children }: { x: number; from: number; to: number; r: number; turns?: number; children: ReactNode }) {
  const n = 24;
  const half = (k: number) =>
    Array.from({ length: n + 1 }, (_x, i) => {
      const turn = (k + i / n) / 2;
      const q = turn * 2 * Math.PI;
      return rowView.at(x + Math.cos(q) * r, Math.sin(q) * r, from + ((to - from) * turn) / turns);
    });
  const wire = (k: number) => {
    const d = half(k).map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)},${b.toFixed(1)}`).join(' ');
    return (
      <g key={k} fill="none" strokeLinecap="round">
        <path d={d} stroke="#1d2327" strokeWidth={7.4} />
        <path d={d} stroke={k % 2 ? '#c3c9cf' : '#7d858d'} strokeWidth={4.8} />
        {k % 2 === 1 && <path d={d} stroke="#f4f6f8" strokeWidth={1.6} />}
      </g>
    );
  };
  const halves = Array.from({ length: turns * 2 }, (_x, k) => k);
  return (
    <g>
      {halves.filter((k) => k % 2 === 0).map(wire)}
      {children}
      {halves.filter((k) => k % 2 === 1).map(wire)}
    </g>
  );
}

export function ValveRowBase() {
  const { Box, Round } = rowView;
  return (
    <Base {...ROW}>
      <Box center={[0, 0, -10]} size={[600, 70, 20]} metal="aluminum" />
      {ROW_X.map((x) => {
        const Ring = (p: { from: number; to: number; r: number; metal?: Metal }) => <Round axis="z" center={[x, 0, 0]} {...p} />;
        return (
          <g key={x}>
            <Ring from={0} to={4} r={23} />
            <Spring x={x} from={6} to={52} r={16}>
              <Ring from={4} to={54} r={6} />
            </Spring>
            <Ring from={54} to={SPRING.top} r={20} />
            <Ring from={SPRING.top} to={SPRING.top + 9} r={6} />
          </g>
        );
      })}
    </Base>
  );
}

