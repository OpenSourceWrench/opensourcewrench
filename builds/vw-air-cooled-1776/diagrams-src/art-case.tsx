// Base drawings for the case, oil pump, flywheel, and distributor drive: diagrams 5, 6, 10, 11, 21, and 29. No words here.
import { Base, view, type Metal } from '../../../scripts/diagram-art';
import { around, box2, gear, ring, solids, type P2 } from './solids';

/* ---------- 5: the case seen from below, with what goes in each relief port hanging under it. ---------- */

export const RELIEF = { width: 640, height: 440 };
/** The tilt is negative, so you look up at the bottom of the case. x runs from the flywheel to the pulley. */
export const reliefView = view({ yaw: 0, tilt: -24, scale: 1, x: 320, y: 96 });
/** The middle of the bottom. The guide doesn't say which half of the case the ports are in. */
export const PORT_Y = 14;
/** Heights are below the case. The springs' lengths are in proportion to their sizes in the guide, 32.3 and 82. */
export const PORTS = [
  { x: -196, spring: 52 },
  { x: 196, spring: 132 },
].map((p) => ({ ...p, piston: [-62, -92], end: -92 - p.spring, washer: [-92 - p.spring - 12, -92 - p.spring - 16], plug: [-92 - p.spring - 28, -92 - p.spring - 58] }));

export function CaseBottomReliefBase() {
  const { Prism, Turn } = solids(reliefView);
  return (
    <Base {...RELIEF}>
      <Prism axis="z" points={box2(-286, -76, 286, 104, 26)} from={0} to={58} metal="aluminum" />
      {PORTS.map((p) => (
        <g key={p.x}>
          <Prism axis="z" points={ring([p.x, PORT_Y], 24)} from={-5} to={0} metal="aluminum" holes={[ring([p.x, PORT_Y], 15)]} />
          {/* the hollow piston: closed at the top, toward the case, and open at the bottom */}
          <Turn center={[p.x, PORT_Y, 0]} profile={[[0, p.piston[0]], [14, p.piston[0]], [14, p.piston[1]], [9, p.piston[1]], [9, p.piston[0] - 6], [0, p.piston[0] - 6]]} />
          <Turn center={[p.x, PORT_Y, 0]} profile={[[11, p.washer[0]], [19, p.washer[0]], [19, p.washer[1]], [11, p.washer[1]]]} metal="copper" />
          <Turn center={[p.x, PORT_Y, 0]} profile={[[0, p.plug[0]], [12, p.plug[0]], [12, p.plug[1] + 13], [20, p.plug[1] + 13], [20, p.plug[1]], [0, p.plug[1]]]} />
        </g>
      ))}
    </Base>
  );
}

/* ---------- 6: the left half, with its bearing saddles up. ---------- */

export const HALF = { width: 640, height: 420 };
export const halfView = view({ yaw: -20, tilt: 38, scale: 1.0, x: 66, y: 190 });
/** `pin` is where the dowel pin is, from the middle of the saddle: toward the flywheel for the full-circle bearings. */
export const SADDLES = [
  { n: '#1', x: 52, r: 36, w: 44, pin: -12 }, { n: '#2', x: 196, r: 36, w: 44, pin: 0 },
  { n: '#3', x: 332, r: 36, w: 44, pin: -12 }, { n: '#4', x: 462, r: 27, w: 38, pin: -10 },
] as const;
export const LIFT = 104;

export function CaseTopLeftBase() {
  const { Prism } = solids(halfView);
  const { Box, Round } = halfView;
  const alu: Metal = 'aluminum';
  return (
    <Base {...HALF}>
      <Box center={[256, 0, -58]} size={[552, 208, 12]} metal={alu} />
      <Box center={[256, 96, -26]} size={[552, 16, 52]} metal={alu} />
      <Box center={[-12, 0, -26]} size={[16, 176, 52]} metal={alu} />
      {SADDLES.map((s) => (
        <Prism key={s.n} axis="x" from={s.x - s.w / 2} to={s.x + s.w / 2} metal={alu}
          points={[[-88, -52], [88, -52], [88, 0], [s.r, 0], ...ring([0, 0], s.r, 24, 0, -180).slice(1, -1), [-s.r, 0], [-88, 0]]} />
      ))}
      <Box center={[524, 0, -26]} size={[16, 176, 52]} metal={alu} />
      <Box center={[256, -96, -26]} size={[552, 16, 52]} metal={alu} />
      {/* each bearing, lifted off its saddle */}
      {SADDLES.map((s) => s.n === '#2' ? (
        <g key={s.n}>
          {([1, -1] as const).map((d) => (
            <Prism key={d} axis="x" from={s.x - 19} to={s.x + 19}
              points={[...ring([0, LIFT + d * 13], s.r - 2, 24, 0, d * 180), ...ring([0, LIFT + d * 13], s.r - 9, 24, d * 180, 0)]} />
          )).reverse()}
        </g>
      ) : <Round key={s.n} center={[0, 0, LIFT]} from={s.x - 19} to={s.x + 19} r={s.r - 2} bore={s.r - 9} />)}
    </Base>
  );
}

/* ---------- 29: the gear-end cam saddle in both halves, seen along the cam. ---------- */

export const TANGS = { width: 640, height: 230 };
/** The half with the notch, then the half without one. */
export const tangViews = [158, 474].map((x) => view({ yaw: -10, tilt: 16, scale: 1, x, y: 66 }));
export const SADDLE = { r: 70, shell: 7, front: -34, back: 34 };

export function CamBearingTangsBase() {
  const { r, shell, front, back } = SADDLE;
  return (
    <Base {...TANGS}>
      {tangViews.map((v, k) => { const { Prism } = solids(v); return (
        <g key={k}>
          <Prism from={front} to={back} metal="aluminum" points={[[-130, 0], [-130, -128], [130, -128], [130, 0], [r, 0], ...ring([0, 0], r, 36, 0, -180).slice(1, -1), [-r, 0]]} />
          <Prism from={front} to={back} metal="bronze" points={[...ring([0, 0], r, 36, 0, -180), ...ring([0, 0], r - shell, 36, -180, 0)]} />
        </g>
      ); })}
    </Base>
  );
}

/* ---------- 10: the oil pump, apart along the crank, from the case out to the nuts. ---------- */

export const PUMP = { width: 640, height: 300 };
export const pumpView = view({ yaw: -36, tilt: 17, scale: 1.02, x: 134, y: 112 });
/** Where each part is, from the case out. */
export const PUMP_X = { case: -60, inner: 44, body: 204, outer: 300, cover: 392, nuts: 470 };
export const PUMP_TANG = { from: 98, to: 176 };
const CORNERS: P2[] = [[-42, 42], [42, 42], [42, -42], [-42, -42]];

export function OilPumpExplodedBase() {
  const { Prism, Hex } = solids(pumpView);
  const { Round } = pumpView;
  const plate = box2(-57, -57, 57, 57, 16);
  const studs = CORNERS.map((c) => ring(c, 6, 20));
  return (
    <Base {...PUMP}>
      <Prism axis="x" from={PUMP_X.case - 24} to={PUMP_X.case} metal="aluminum" points={box2(-80, -80, 80, 80, 10)} holes={[ring([0, 0], 38), ...studs]} />
      <Prism axis="x" from={PUMP_X.inner - 1.5} to={PUMP_X.inner + 1.5} metal="paper" points={plate} holes={[ring([0, 0], 38), ...studs]} />
      <Round from={PUMP_TANG.from + 14} to={PUMP_TANG.to} r={11} />
      <Prism axis="x" from={PUMP_TANG.to} to={PUMP_X.body + 28} metal="aluminum" points={plate} holes={[around([[0, 23], 26], [[0, -23], 26]), ...studs]} />
      {/* the two pump gears, in the body's open face */}
      <Prism axis="x" from={PUMP_X.body + 25} to={PUMP_X.body + 28} points={gear([0, 22], 25, 10, 6, 90)} holes={[ring([0, 22], 7)]} />
      <Prism axis="x" from={PUMP_X.body + 25} to={PUMP_X.body + 28} points={gear([0, -22], 25, 10, 6, 72)} holes={[ring([0, -22], 7)]} />
      <Prism axis="x" from={PUMP_X.outer - 1.5} to={PUMP_X.outer + 1.5} metal="paper" points={plate} holes={[around([[0, 23], 26], [[0, -23], 26]), ...studs]} />
      <Prism axis="x" from={PUMP_X.cover - 7} to={PUMP_X.cover + 7} points={plate} holes={studs} />
      {CORNERS.map((c) => <Hex key={c.join()} c={c} r={11} from={PUMP_X.nuts - 6} to={PUMP_X.nuts + 6} bore={5} />)}
    </Base>
  );
}

/* ---------- 11: checking end play. The near half of the flywheel is cut away. x runs out of the case. ---------- */

export const ENDPLAY = { width: 640, height: 380 };
export const endView = view({ yaw: -24, tilt: 14, scale: 1.1, x: 214, y: 230 });
export const END = { shims: [68, 77, 86], wheel: [106, 146], r: 112, tip: 162, tool: 242, high: 140, low: 74 };

export function FlywheelEndPlayBase() {
  const { Prism, Hex } = solids(endView);
  const { Round, Box } = endView;
  const wheel: P2[] = ring([0, 0], END.r, 40, -90, 90);
  const T: Metal = 'black';
  return (
    <Base {...ENDPLAY}>
      <Box center={[-90, 44, 112]} size={[180, 88, 84]} metal="aluminum" />
      <Round from={-180} to={34} r={24} />
      <Round from={32} to={58} r={40} />
      {/* the far half of the flywheel */}
      <Prism axis="x" from={END.wheel[0]} to={END.wheel[1]} points={wheel} />
      <Round from={END.wheel[0]} to={END.wheel[1]} r={16} />
      <Round from={END.wheel[1]} to={END.wheel[1] + 6} r={27} />
      <Hex r={23} from={END.wheel[1] + 6} to={END.wheel[1] + 28} />
      {/* the tool: a long bolt to the case, a bar, and the adjusting bolt */}
      <Round center={[0, 20, END.high]} from={0} to={END.tool - 8} r={6} />
      <Round center={[0, 20, END.low]} from={END.tip} to={END.tool - 8} r={6} />
      <Box center={[END.tool, 20, (END.high + END.low) / 2]} size={[16, 26, END.high - END.low + 34]} metal={T} />
      <Hex c={[20, END.high]} r={12} from={END.tool + 8} to={END.tool + 20} />
      <Hex c={[20, END.low]} r={12} from={END.tool + 8} to={END.tool + 20} />
    </Base>
  );
}

/* ---------- 21: the distributor drive shaft in its bore. The near half of the case is cut away. ---------- */

export const DRIVE = { width: 260, height: 440 };
export const driveView = view({ yaw: 0, tilt: 15, scale: 1.12, x: 140, y: 362 });
export const DRIVE_Z = { washers: [1, 8], gear: [15, 50], shaft: 178, spring: [178, 212], dist: [232, 300] };

export function DistDriveBase() {
  const { Prism, Turn } = solids(driveView);
  const { Round } = driveView;
  return (
    <Base {...DRIVE}>
      <Turn half metal="aluminum" profile={[[22, -44], [62, -44], [62, 205], [41, 205], [41, 0], [22, 0]]} />
      <Prism axis="z" from={DRIVE_Z.gear[0]} to={DRIVE_Z.gear[1]} points={gear([0, 0], 32, 16, 6, 90)} metal="bronze" />
      <Round axis="z" from={DRIVE_Z.gear[1]} to={DRIVE_Z.shaft} r={16} />
      <Round axis="z" from={DRIVE_Z.dist[0]} to={DRIVE_Z.dist[1]} r={14} metal="aluminum" />
      {/* the crank's gear, in front of the cut wall */}
      <Prism from={-26} to={-4} points={gear([-62, 32], 34, 18, 6, 0)} metal="bronze" holes={[ring([-62, 32], 13)]} />
    </Base>
  );
}
