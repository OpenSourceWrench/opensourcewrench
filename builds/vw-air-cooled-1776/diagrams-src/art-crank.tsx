// Base drawings for the crank, rods, and timing gears: diagrams 1, 2, 4, 7, and 8. No words here.
import { Base, path, view, type V3 } from '../../../scripts/diagram-art';
import { around, box2, gear, ring, solids, type P2 } from './solids';

/* ---------- 1 and 2: the crank. x is along the crank, from the flywheel end to the pulley end. ---------- */

/** Where each part of the bare crank is, along x. The throws point up, down, down, and up. */
export const THROWS = [{ x: 92, up: true }, { x: 142, up: false }, { x: 252, up: false }, { x: 302, up: true }];
export const THROW = 44;
export const MAINS = { '#1': 37, '#2': 197, '#3': 357 } as const;

function crankParts(v: ReturnType<typeof view>) {
  const { Round } = v;
  const { Prism, Turn } = solids(v);
  const web = (x: number, ends: number[]) => <Prism axis="x" from={x} to={x + 14} metal="iron" points={around([[0, 0], 29], ...ends.map((z): [P2, number] => [[0, z], 25]))} />;
  const pin = (x: number, z: number) => <Round center={[0, 0, z]} from={x - 18} to={x + 18} r={18} />;
  /** From the flywheel flange to the web before #3. */
  const Body = ({ bearings = false }) => (
    <>
      <Round from={0} to={14} r={27} />
      <Round from={14} to={60} r={21} />
      {bearings && <Round from={MAINS['#1'] - 18} to={MAINS['#1'] + 18} r={27} bore={21} metal="aluminum" />}
      {web(60, [THROW])}{pin(92, THROW)}{web(110, [THROW, -THROW])}{pin(142, -THROW)}{web(160, [-THROW])}
      <Round from={174} to={220} r={21} />
      {bearings && <Round from={MAINS['#2'] - 18} to={MAINS['#2'] + 18} r={27} bore={21} metal="aluminum" />}
      {web(220, [-THROW])}{pin(252, -THROW)}{web(270, [-THROW, THROW])}{pin(302, THROW)}{web(320, [THROW])}
    </>
  );
  /** A rod with its cap, with the bore along the crank. `dir` is which way the small end points. */
  const Rod = ({ x, z, dir }: { x: number; z: number; dir: 1 | -1 }) => {
    const big = <Prism key="b" axis="x" from={x - 11} to={x + 11} points={around([[0, z], 25], [[25, z], 9], [[-25, z], 9])} holes={[ring([0, z], 17)]} />;
    const beam = <Prism key="m" axis="x" from={x - 6} to={x + 6} points={around([[0, z + dir * 26], 11], [[0, z + dir * 74], 7])} />;
    const small = <Prism key="s" axis="x" from={x - 11} to={x + 11} points={ring([0, z + dir * 84], 14)} holes={[ring([0, z + dir * 84], 8)]} />;
    return <>{dir > 0 ? [big, beam, small] : [small, beam, big]}</>;
  };
  return { Body, Rod, Round, Prism, Turn };
}

export const EXPLODED = { width: 640, height: 470 };
export const explodedView = view({ yaw: -24, tilt: 17, scale: 0.85, x: 46, y: 222 });
/** The parts on the crank nose, flywheel side first, in CRANK_FRONT_ORDER. `r` is how far each one reaches. */
export const NOSE = [
  { x: 396, r: 31 }, { x: 452, r: 44 }, { x: 499, r: 22 }, { x: 545, r: 32 }, { x: 582, r: 19 }, { x: 622, r: 24 }, { x: 672, r: 50 },
];
export const EXPLODED_BEARING_Z = 104;
export const EXPLODED_ROD_Z = [158, -122];

export function CrankExplodedBase() {
  const { Body, Rod, Round, Prism } = crankParts(explodedView);
  const Shaft = ({ from, to }: { from: number; to: number }) => <Round from={from} to={to} r={11.5} />;
  const [b3, cg, sp, dg, sn, b4, sl] = NOSE.map((p) => p.x);
  return (
    <Base {...EXPLODED}>
      {/* #1 and #2 lifted off their journals */}
      <Round center={[0, 0, EXPLODED_BEARING_Z]} from={MAINS['#1'] - 18} to={MAINS['#1'] + 18} r={29} bore={22} metal="aluminum" />
      <Round center={[0, 0, EXPLODED_BEARING_Z]} from={MAINS['#2'] - 18} to={MAINS['#2'] + 18} r={29} bore={22} metal="aluminum" />
      {THROWS.map((t) => <Rod key={t.x} x={t.x} z={EXPLODED_ROD_Z[t.up ? 0 : 1]} dir={t.up ? 1 : -1} />)}
      <Body />
      <Round from={334} to={352} r={21} />
      <Shaft from={352} to={b3 - 16} />
      <Round from={b3 - 16} to={b3 + 16} r={31} bore={24} metal="aluminum" />
      <Shaft from={b3 - 14} to={cg - 13} />
      <Prism axis="x" from={cg - 13} to={cg + 13} points={gear([0, 0], 44, 22, 6)} holes={[ring([0, 0], 13)]} />
      <Shaft from={cg + 13} to={sp - 8} />
      <Round from={sp - 8} to={sp + 8} r={22} bore={13} />
      <Shaft from={sp + 7} to={dg - 13} />
      <Prism axis="x" from={dg - 13} to={dg + 13} points={gear([0, 0], 32, 14, 6)} metal="bronze" holes={[ring([0, 0], 13)]} />
      <Shaft from={dg + 13} to={sn - 2} />
      <Round from={sn - 2} to={sn + 2} r={19} bore={13} metal="black" />
      <Shaft from={sn + 2} to={b4 - 14} />
      <Round from={b4 - 14} to={b4 + 14} r={24} bore={16} metal="aluminum" />
      <Shaft from={b4 + 13} to={sl - 2} />
      <Round from={sl - 2} to={sl + 2} r={50} bore={13} />
      <Shaft from={sl + 2} to={736} />
    </Base>
  );
}

export const LABELED = { width: 640, height: 300 };
export const labeledView = view({ yaw: -22, tilt: 18, scale: 1.02, x: 44, y: 118 });
/** #4 is out past the gears' seat. */
export const LABELED_MAINS = { ...MAINS, '#4': 512 } as const;
export const GEAR_SEAT = [384, 490];

export function CrankLabeledBase() {
  const { Body, Round } = crankParts(labeledView);
  const m = LABELED_MAINS;
  return (
    <Base {...LABELED}>
      <Body bearings />
      <Round from={334} to={GEAR_SEAT[0]} r={21} />
      <Round from={m['#3'] - 18} to={m['#3'] + 18} r={27} bore={21} metal="aluminum" />
      <Round from={m['#3'] + 17} to={GEAR_SEAT[0]} r={21} />
      <Round from={GEAR_SEAT[0]} to={GEAR_SEAT[1]} r={15} />
      <Round from={GEAR_SEAT[1]} to={532} r={15} />
      <Round from={530} to={586} r={11} />
      {/* the bearings, on their journals */}
      <Round from={m['#4'] - 17} to={m['#4'] + 17} r={25} bore={16} metal="aluminum" />
      <Round from={530} to={586} r={11} />
    </Base>
  );
}

/* ---------- 4: a rod, lying down as it does in the engine. x runs from the cap to the small end, and y is along the crank. ---------- */

export const ROD = { width: 600, height: 540 };
export const rodView = view({ yaw: -22, tilt: 26, scale: 1.3, x: 190, y: 168 });
export const fourView = view({ yaw: -58, tilt: 26, scale: 0.72, x: 150, y: 420 });
export const FOUR_Y = [0, 92, 184, 276];
export const ROD_TOP = 66;

function RodAndCap({ v, y = 0 }: { v: ReturnType<typeof view>; y?: number }) {
  const { Prism } = solids(v);
  const [n, f] = [y - 22, y + 22];
  const bore = (s: 1 | -1): P2[] => [...ring([0, 0], 46, 24, s > 0 ? 90 : 270, s > 0 ? -90 : 90)].map(([x, z]) => [x + s, z]);
  /** One side of the big end: the round part, and a shoulder at the top and the bottom. */
  const side = (s: 1 | -1): P2[] => {
    const t = ROD_TOP;
    const outer: P2[] = s > 0
      ? [[1, -t], [34, -t], [36, -50], ...ring([0, 0], 62, 14, -50, 50), [36, 50], [34, t], [1, t]]
      : [[-1, t], [-30, t], [-34, 52], ...ring([0, 0], 62, 14, 124, 236), [-34, -52], [-30, -t], [-1, -t]];
    return [...outer, ...bore(s)];
  };
  return (
    <>
      <Prism points={side(-1)} from={n} to={f} />
      <Prism points={around([[70, 0], 30], [[210, 0], 18])} from={y - 10} to={y + 10} />
      <Prism points={ring([250, 0], 34)} from={n + 2} to={f - 2} holes={[ring([250, 0], 21)]} />
      <Prism points={side(1)} from={n} to={f} />
    </>
  );
}

export function RodOrientationBase() {
  const { Turn } = solids(rodView);
  return (
    <Base {...ROD}>
      <RodAndCap v={rodView} />
      {/* the bearing shells, seen through the big end's bore */}
      <clipPath id="bore"><path d={path(ring([0, 0], 46).map(([x, z]) => rodView.at(x, -22, z)))} /></clipPath>
      <g clipPath="url(#bore)"><Turn axis="y" profile={[[39, -22], [46, -22], [46, 22], [39, 22]]} metal="bronze" /></g>
      {[...FOUR_Y].reverse().map((y) => <RodAndCap key={y} v={fourView} y={y} />)}
    </Base>
  );
}

/* ---------- 7: a cross section of the case, seen along the crank. ---------- */

export const CLEAR = { width: 640, height: 330 };
export const clearView = view({ yaw: -12, tilt: 10, scale: 1.12, x: 236, y: 168 });
/** The crank pin, and the way the rod points from it, toward the cylinder on the right. */
const PIN: P2 = [-10, 44];
const SMALL_END: P2 = [262, 0];
const aim = Math.atan2(SMALL_END[1] - PIN[1], SMALL_END[0] - PIN[0]);
/** A point on the rod: `along` toward the small end from the crank pin, and `up` across it. */
export const onRod = (along: number, up: number): P2 => [PIN[0] + along * Math.cos(aim) - up * Math.sin(aim), PIN[1] + along * Math.sin(aim) + up * Math.cos(aim)];
export const BOLTS = { head: 28, nut: -30, up: 33 };
export const SWING = Math.hypot(...onRod(BOLTS.nut - 5, BOLTS.up + 7));
export const WALL = { r: 118, thick: 20, gap: 30 };

/** A rod bolt's head or its nut, as an outline. They're drawn over the art, because they're what this diagram is about. */
export const boltEnd = (from: number, to: number, up: number) => box2(from, up - 7, to, up + 7).map(([a, u]) => onRod(a, u));

export function RodClearanceBase() {
  const { Prism } = solids(clearView);
  const { Round } = clearView;
  const wall: P2[] = [...ring([0, 0], WALL.r + WALL.thick, 60, WALL.gap, 360 - WALL.gap), ...ring([0, 0], WALL.r, 60, WALL.gap, 360 - WALL.gap).reverse()];
  const rod = (pts: P2[]) => pts.map(([a, u]) => onRod(a, u));
  const big = (s: 1 | -1): P2[] => rod(s > 0
    ? [[1, -40], [22, -40], ...ring([0, 0], 36, 14, -46, 46), [22, 40], [1, 40]]
    : [[-1, 40], [-22, 40], ...ring([0, 0], 36, 14, 130, 230), [-22, -40], [-1, -40]]);
  return (
    <Base {...CLEAR}>
      <Prism points={wall} from={-34} to={34} metal="aluminum" />
      <Round axis="y" from={14} to={60} r={24} />
      <Prism points={around([[0, 0], 32], [PIN, 28])} from={14} to={28} metal="iron" />
      <Prism points={ring(onRod(276, 0), 20)} from={-14} to={14} holes={[ring(onRod(276, 0), 12)]} />
      <Prism points={rod(around([[40, 0], 17], [[262, 0], 11]))} from={-7} to={7} />
      <Prism points={ring(onRod(276, 0), 20)} from={-14} to={14} holes={[ring(onRod(276, 0), 12)]} />
      <Prism points={big(-1)} from={-14} to={14} />
      <Prism points={big(1)} from={-14} to={14} />
      <Round axis="y" center={[PIN[0], 0, PIN[1]]} from={-16} to={14} r={23} />
    </Base>
  );
}

/* ---------- 8: the timing gears, seen from the pulley side. ---------- */

export const TIMING = { width: 600, height: 430 };
export const timingView = view({ yaw: -7, tilt: 7, scale: 1.42, x: 164, y: 214 });
export const CRANK_GEAR = { r: 112, teeth: 18, tooth: 20 };
export const CAM_GEAR = { x: 306, r: 214, teeth: 36, tooth: 20 };

export function CamTimingBase() {
  const { Prism } = solids(timingView);
  const c: P2 = [CAM_GEAR.x, 0];
  return (
    <Base {...TIMING}>
      {/* a tooth of the cam gear sits in the gap between two teeth of the crank gear */}
      <Prism points={gear(c, CAM_GEAR.r, CAM_GEAR.teeth, CAM_GEAR.tooth, 180)} from={-14} to={14} metal="aluminum" holes={[ring(c, 36)]} />
      <Prism points={gear([0, 0], CRANK_GEAR.r, CRANK_GEAR.teeth, CRANK_GEAR.tooth, 180 / CRANK_GEAR.teeth)} from={-14} to={20} holes={[ring([0, 0], 34)]} />
    </Base>
  );
}
export const onCrankGear = (r: number, deg: number, y = -14): V3 => [r * Math.cos((deg * Math.PI) / 180), y, r * Math.sin((deg * Math.PI) / 180)];
