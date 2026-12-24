// Base drawings for the pistons, cylinders, heads, and valve train: diagrams 12, 13, 15, 17, 28, 30, and 31. No words here.
import { Base, view } from '../../../scripts/diagram-art';
import { around, box2, ring, solids, type P2 } from './solids';

/* ---------- 12: a piston with its rings on. ---------- */

export const PISTON = { width: 260, height: 270 };
export const pistonView = view({ yaw: 0, tilt: 34, scale: 1.08, x: 130, y: 76 });
export const PISTON_R = 96;
/** Top and bottom of each ring, below the crown. */
export const RINGS = { upper: [-15, -23], lower: [-34, -42], rails: [[-54, -57], [-66, -69]], expander: [-57, -66], skirt: -142 };

export function PistonRingsBase() {
  const { Round } = pistonView;
  const Band = ({ a, b, r = PISTON_R, metal = 'aluminum' }: { a: number; b: number; r?: number; metal?: 'aluminum' | 'iron' | 'steel' }) => <Round axis="z" from={a} to={b} r={r} metal={metal} />;
  const R = RINGS;
  return (
    <Base {...PISTON}>
      <Band a={R.skirt} b={R.rails[1][1]} />
      <Band a={R.rails[1][1]} b={R.rails[1][0]} r={PISTON_R + 3} metal="iron" />
      <Band a={R.expander[1]} b={R.expander[0]} r={PISTON_R - 1} metal="steel" />
      <Band a={R.rails[0][1]} b={R.rails[0][0]} r={PISTON_R + 3} metal="iron" />
      <Band a={R.rails[0][0]} b={R.lower[1]} />
      <Band a={R.lower[1]} b={R.lower[0]} r={PISTON_R + 3} metal="iron" />
      <Band a={R.lower[0]} b={R.upper[1]} />
      <Band a={R.upper[1]} b={R.upper[0]} r={PISTON_R + 3} metal="iron" />
      <Band a={R.upper[0]} b={0} />
    </Base>
  );
}

/* ---------- 13: one cylinder cut in half, on the case, with its piston inside and the head lifted off. ---------- */

export const DECK = { width: 640, height: 430 };
export const deckView = view({ yaw: 0, tilt: 13, scale: 1.12, x: 222, y: 372 });
export const DECK_Z = { shim: [0, 7], cylinder: [7, 192], piston: 158, head: [246, 306] };
const FINS = Array.from({ length: 8 }, (_x, k) => 38 + k * 18);

export function DeckDepthBase() {
  const { Turn } = solids(deckView);
  const Z = DECK_Z;
  const [b, t] = Z.cylinder;
  // Down the bore, then up the outside with its fins.
  const wall: P2[] = [[71, t], [71, b], [98, b], [98, b + 10], [86, b + 10], ...FINS.flatMap((z): P2[] => [[86, z], [116, z], [116, z + 6], [86, z + 6]]), [86, t]];
  const dome: P2[] = Array.from({ length: 9 }, (_x, k) => { const q = (k / 8) * (Math.PI / 2); return [66 * Math.sin(q), Z.head[0] + 34 * Math.cos(q)]; });
  return (
    <Base {...DECK}>
      <Turn half metal="aluminum" profile={[[74, -36], [150, -36], [150, 0], [74, 0]]} />
      <Turn half metal="bronze" profile={[[74, Z.shim[0]], [104, Z.shim[0]], [104, Z.shim[1]], [74, Z.shim[1]]]} />
      <Turn half metal="steel" profile={wall} />
      <Turn half metal="aluminum" profile={[[0, Z.piston], [0, Z.piston - 20], [54, Z.piston - 24], [58, 46], [68, 46], [68, Z.piston]]} />
      <Turn half metal="aluminum" profile={[...dome, [118, Z.head[0]], [118, Z.head[1]], [0, Z.head[1]]]} />
    </Base>
  );
}

/* ---------- 15: a cylinder seen along its bore, with the tin under it. ---------- */

export const TIN = { width: 420, height: 380 };
export const tinView = view({ yaw: -20, tilt: 12, scale: 1.12, x: 196, y: 200 });
export const TIN_R = { bore: 50, barrel: 64, fin: 98, tin: 110 };
export const TIN_Y = [-62, 62];

export function DeflectorTinBase() {
  const { Prism } = solids(tinView);
  const { Round, Face } = tinView;
  const r = TIN_R;
  const arc = (a: number, b: number) => <Prism from={TIN_Y[0]} to={TIN_Y[1]} metal="blue" points={[...ring([0, 0], r.tin, 24, a, b), ...ring([0, 0], r.tin + 5, 24, b, a)]} />;
  return (
    <Base {...TIN}>
      {arc(-170, -58)}
      <Round axis="y" from={-58} to={82} r={r.barrel} />
      {[56, 38, 20, 2, -16, -34, -52].map((y) => <Round key={y} axis="y" from={y} to={y + 6} r={r.fin} />)}
      <Round axis="y" from={-82} to={-52} r={r.barrel} bore={r.bore} />
      {arc(-60, -10)}
      <Face points={[...ring([0, 0], r.tin, 40, -170, -10), ...ring([0, 0], r.tin + 5, 40, -10, -170)].map(([x, z]) => [x, TIN_Y[0], z])} metal="blue" />
    </Base>
  );
}

/* ---------- 17: three valve tips. ---------- */

export const TIPS = { width: 640, height: 170 };
export const tipView = view({ yaw: 0, tilt: 58, scale: 1.15, x: 320, y: 62 });
export const TIP_X = [-182, 0, 182];
export const TIP_R = 46;

export function RockerWitnessBase() {
  const { Round } = tipView;
  return <Base {...TIPS}>{TIP_X.map((x) => <Round key={x} axis="z" center={[x, 0, 0]} from={-90} to={0} r={TIP_R} />)}</Base>;
}

/* ---------- 28: a rocker, seen along the rocker shaft. ---------- */

export const ROCKER = { width: 640, height: 330 };
export const rockerView = view({ yaw: -13, tilt: 12, scale: 1.22, x: 262, y: 118 });
export const ROCKER_P = { push: -138, valve: 128, tip: -52, stand: [-104, 24], shims: [-116, -110, -104], head: -116 };

export function RockerGeometryBase() {
  const { Prism } = solids(rockerView);
  const { Round, Box } = rockerView;
  const p = ROCKER_P;
  return (
    <Base {...ROCKER}>
      <Box center={[-4, 30, p.head - 18]} size={[372, 130, 36]} metal="aluminum" />
      <Prism from={34} to={78} points={[[-34, p.stand[0]], [34, p.stand[0]], [24, -20], ...ring([0, 0], 24, 12, 0, 180), [-24, -20]]} />
      <Round axis="y" from={-18} to={34} r={14} />
      <Round axis="z" center={[p.valve, 0, 0]} from={p.head} to={p.tip - 1} r={10} />
      <Round axis="z" center={[p.valve, 0, 0]} from={p.tip} to={0} r={9} metal="iron" />
      <Prism from={-6} to={6} points={around([[p.push + 2, -16], 7], [[p.push - 26, p.head + 2], 7])} />
      <Prism from={-18} to={18} points={around([[0, 0], 27], [[p.push, 0], 14])} />
      <Prism from={-18} to={18} points={around([[0, 0], 27], [[p.valve, 0], 15])} />
      <Prism from={-19} to={19} points={ring([0, 0], 27)} holes={[ring([0, 0], 14)]} />
      <Round axis="z" center={[p.valve, 0, 0]} from={15} to={26} r={9} metal="iron" />
      <Round axis="y" from={-34} to={-14} r={14} />
    </Base>
  );
}

/* ---------- 30: the crank nose, facing the pulley end, with a cylinder on each side. ---------- */

export const NOSE_BOX = { width: 272, height: 144 };
export const noseView = view({ yaw: 0, tilt: 9, scale: 1, x: 136, y: 74 });
export const NOSE_R = 34;
export const NOSE_Y = -46;

export function CrankKeyTdcBase() {
  const { Prism } = solids(noseView);
  const { Round } = noseView;
  return (
    <Base {...NOSE_BOX}>
      {([-1, 1] as const).map((s) => (
        <g key={s}>
          <Round center={[0, 34, 0]} from={s * 66} to={s * 126} r={27} />
          {[78, 90, 102, 114].map((x) => <Round key={x} center={[0, 34, 0]} from={s * x} to={s * (x + 5)} r={35} />)}
        </g>
      ))}
      <Prism from={0} to={62} metal="aluminum" points={box2(-70, -62, 70, 62, 14)} />
      <Round axis="y" from={NOSE_Y} to={0} r={NOSE_R} />
    </Base>
  );
}

/* ---------- 31: the underside of a head, with its fins toward you. ---------- */

export const HEAD = { width: 330, height: 250 };
export const headView = view({ yaw: -8, tilt: 52, scale: 0.98, x: 165, y: 116 });
export const HEAD_FINS = Array.from({ length: 8 }, (_x, k) => -70 + k * 20);
export const HEAD_GAP = 26;

export function HeadDeflectorBase() {
  const { Box } = headView;
  return (
    <Base {...HEAD}>
      <Box center={[0, 0, -16]} size={[296, 164, 32]} metal="aluminum" />
      <Box center={[0, 0, 0.5]} size={[HEAD_GAP * 2, 164, 1]} metal="iron" />
      {[...HEAD_FINS].reverse().flatMap((y) => [-1, 1].map((s) => (
        <Box key={`${y}${s}`} center={[s * (HEAD_GAP + 61), y, 11]} size={[122, 6, 22]} metal="aluminum" />
      )))}
    </Base>
  );
}
