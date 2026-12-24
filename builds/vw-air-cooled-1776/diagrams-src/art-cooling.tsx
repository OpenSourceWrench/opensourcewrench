// Base drawings for the alternator, its stand, the fan, and the belt: diagrams 25, 26, and 27. No words here.
import { Base, view, type V3 } from '../../../scripts/diagram-art';
import { ring, solids, type P2 } from './solids';

/* ---------- 25: the stand's stack, seen from the pulley end, as in diagram 32. Each part goes down over the studs. ---------- */

export const STAND = { width: 470, height: 440 };
export const standView = view({ yaw: -24, tilt: 15, scale: 0.96, x: 226, y: 366 });
/** The height of the bottom of each part. */
export const STAND_Z = { gasket: 46, plate: 122, second: 176, stand: 214, washer: 292, nut: 313, stud: 350 };
export const STUDS: P2[] = [[84, 84], [-84, 84], [84, -84], [-84, -84]];
/** The oil filler is on the right, toward cylinders 1 and 2, as in the guide's cover drawing. */
export const FILLER: V3 = [76, -4, 352];

export function AlternatorStandStackBase() {
  const { Prism, Turn, Hex } = solids(standView);
  const { Round } = standView;
  const Z = STAND_Z;
  const square = (h: number, r = 18): P2[] => [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].flatMap(([sx, sy, a]) => ring([sx * (h - r), sy * (h - r)], r, 6, a, a + 90));
  const stud = ([x, y]: P2, from: number, to: number) => <Round key={`${x}${y}${from}`} axis="z" center={[x, y, 0]} from={from} to={to} r={8} />;
  const studs = (from: number, to: number) => STUDS.map((s) => stud(s, from, to));
  /** A louver under the plate: curved on the left, and open on the right. */
  const louver = (x: number, front: number) => (
    <Prism key={x} axis="y" from={front} to={46} points={[[x, Z.plate], [x - 32, Z.plate], ...Array.from({ length: 7 }, (_k, k): P2 => { const q = (k / 6) * (Math.PI / 2); return [x - 32 * Math.cos(q), Z.plate - 30 * Math.sin(q)]; })]} />
  );
  /** A stud above the stand, with its spring washer and nut. */
  const top = (s: P2) => (
    <g key={s.join()}>
      {stud(s, Z.stand + 16, Z.washer)}
      <Round axis="z" center={[s[0], s[1], 0]} from={Z.washer} to={Z.washer + 4} r={17} bore={9} metal="blue" />
      {stud(s, Z.washer + 3, Z.nut)}
      <Hex axis="z" c={s} r={16} from={Z.nut} to={Z.nut + 13} />
      {stud(s, Z.nut + 13, Z.stud)}
    </g>
  );
  return (
    <Base {...STAND}>
      <Prism axis="z" points={square(104)} from={-44} to={0} metal="aluminum" />
      <Prism axis="z" points={square(66, 10)} from={-1} to={0} metal="iron" />
      {studs(0, Z.gasket)}
      <Prism axis="z" points={square(104)} from={Z.gasket} to={Z.gasket + 3} metal="paper" holes={[square(66, 10)]} />
      {studs(Z.gasket + 3, Z.plate)}
      {louver(-34, -60)}{louver(8, -78)}{louver(50, -60)}
      <Prism axis="z" points={square(104)} from={Z.plate} to={Z.plate + 5} metal="steel" />
      {studs(Z.plate + 5, Z.stand)}
      <Prism axis="z" points={square(104)} from={Z.stand} to={Z.stand + 16} metal="aluminum" />
      {/* the two back studs are behind the pedestal, and the two front ones are in front of it */}
      {STUDS.slice(0, 2).map(top)}
      {/* the pedestal, with a round seat on top for the alternator */}
      <Prism axis="y" from={-30} to={30} metal="aluminum" points={[[-44, Z.stand + 16], [44, Z.stand + 16], [52, 300], ...ring([0, 336], 56, 16, -40, -140), [-52, 300]]} />
      <Turn center={[FILLER[0], FILLER[1], 0]} profile={[[0, Z.stand + 16], [17, Z.stand + 16], [17, 330], [23, 330], [23, FILLER[2]], [0, FILLER[2]]]} metal="aluminum" />
      {STUDS.slice(2).map(top)}
    </Base>
  );
}

/* ---------- 26: the alternator and fan, apart along the shaft. You look up a little, to see the slots underneath. ---------- */

export const FAN = { width: 640, height: 310 };
export const fanView = view({ yaw: -28, tilt: -15, scale: 0.92, x: 40, y: 196 });
export const FAN_X = { pulley: -14, alt: [36, 164], strap: [128, 144], plate: 268, hub: [326, 366], fan: [448, 494], washer: 588, nut: [634, 658], end: 688 };
export const ALT_R = 60;

export function AlternatorFanStackBase() {
  const { Prism, Hex, Turn } = solids(fanView);
  const { Round } = fanView;
  const X = FAN_X;
  const Shaft = ({ from, to }: { from: number; to: number }) => <Round from={from} to={to} r={9} />;
  return (
    <Base {...FAN}>
      <Shaft from={-36} to={X.alt[0]} />
      <Round from={X.alt[0]} to={X.strap[0]} r={ALT_R} metal="aluminum" />
      <Round from={X.strap[0]} to={X.strap[1]} r={ALT_R + 4} metal="blue" />
      <Round from={X.strap[1]} to={X.alt[1]} r={ALT_R} metal="aluminum" />
      <Shaft from={X.alt[1]} to={X.plate - 3} />
      <Round from={X.plate - 3} to={X.plate + 3} r={92} bore={26} />
      <Shaft from={X.plate - 2} to={X.hub[0]} />
      <Round from={X.hub[0]} to={X.hub[1]} r={28} />
      <Shaft from={X.hub[1]} to={X.fan[0]} />
      <Round from={X.fan[0]} to={X.fan[1]} r={106} metal="aluminum" />
      <Prism axis="x" from={X.fan[1]} to={X.fan[1] + 1} points={ring([0, 0], 96)} metal="iron" />
      {Array.from({ length: 24 }, (_x, k) => {
        const q = (k * 15 * Math.PI) / 180;
        const [c, s] = [Math.cos(q), Math.sin(q)];
        const at = (r: number, w: number): P2 => [r * c - w * s, r * s + w * c];
        return <Prism key={k} axis="x" from={X.fan[1] + 1} to={X.fan[1] + 2} metal="aluminum" w={1} points={[at(44, -2), at(95, -4), at(95, 4), at(44, 2)]} />;
      })}
      <Turn axis="x" profile={[[0, X.fan[1]], [46, X.fan[1]], [46, X.fan[1] + 5], [0, X.fan[1] + 5]]} metal="aluminum" />
      <Shaft from={X.fan[1] + 5} to={X.washer - 3} />
      <Round from={X.washer - 3} to={X.washer + 3} r={24} bore={10} />
      <Shaft from={X.washer + 2} to={X.nut[0]} />
      <Hex r={22} from={X.nut[0]} to={X.nut[1]} />
      <Shaft from={X.nut[1]} to={X.end} />
    </Base>
  );
}

/* ---------- 27: the alternator pulley, apart along its shaft, and the belt's two pulleys. ---------- */

export const BELT = { width: 640, height: 330 };
export const shimView = view({ yaw: -24, tilt: 13, scale: 1.02, x: 44, y: 138 });
export const SHIM_X = { back: 34, between: [82, 91, 100], front: 152, spare: [224, 233], nut: [268, 290], end: 322 };
export const beltView = view({ yaw: -14, tilt: 9, scale: 1, x: 478, y: 170 });
export const PULLEYS = { alternator: { z: 108, r: 38 }, crank: { z: -78, r: 66 } };

export function BeltShimsBase() {
  const { Turn, Hex } = solids(shimView);
  const { Round } = shimView;
  const X = SHIM_X;
  const Shaft = ({ from, to }: { from: number; to: number }) => <Round from={from} to={to} r={9} />;
  const shim = (x: number) => <Round key={x} from={x - 1.5} to={x + 1.5} r={25} bore={9} metal="blue" />;
  const groove = (z: number, r: number): P2[] => [[0, -11], [r, -11], [r, -8], [r - 12, -2], [r - 12, 2], [r, 8], [r, 11], [0, 11]];
  const Pulley = solids(beltView).Turn;
  return (
    <Base {...BELT}>
      <Shaft from={-24} to={X.back - 20} />
      <Turn axis="x" profile={[[9, X.back], [26, X.back], [66, X.back - 26], [66, X.back - 31], [24, X.back - 5], [9, X.back - 5]]} />
      <Shaft from={X.back} to={X.between[0]} />
      {X.between.map((x, k) => <g key={x}>{shim(x)}<Shaft from={x} to={X.between[k + 1] ?? X.front} /></g>)}
      <Turn axis="x" profile={[[9, X.front], [26, X.front], [66, X.front + 26], [66, X.front + 31], [24, X.front + 5], [9, X.front + 5]]} />
      <Shaft from={X.front + 5} to={X.spare[0]} />
      {X.spare.map((x, k) => <g key={x}>{shim(x)}<Shaft from={x} to={X.spare[k + 1] ?? X.nut[0]} /></g>)}
      <Hex r={20} from={X.nut[0]} to={X.nut[1]} />
      <Shaft from={X.nut[1]} to={X.end} />
      <Pulley axis="y" center={[0, 0, PULLEYS.crank.z]} profile={groove(0, PULLEYS.crank.r)} />
      <Pulley axis="y" center={[0, 0, PULLEYS.alternator.z]} profile={groove(0, PULLEYS.alternator.r)} />
    </Base>
  );
}
