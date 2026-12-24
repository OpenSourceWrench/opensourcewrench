// Base drawings for the top-end diagrams, and where each part is, for the labels. No words here.
import { Base, view, type V3 } from '../../../scripts/diagram-art';
import { ring, solids, teeth } from './solid';

type P2 = [number, number];
const rad = (deg: number) => (deg * Math.PI) / 180;

// ---- piston-rings: from above. x is across, y is toward the front, and z is up.
export const PISTON = { width: 680, height: 300 };
export const crownView = view({ yaw: 0, tilt: 68, scale: 1, x: 150, y: 150 });
export const ringView = view({ yaw: 0, tilt: 68, scale: 1, x: 462, y: 150 });
export const CROWN_R = 96;
export const RING_R = 92;

export function PistonRingsBase() {
  const P = solids(crownView);
  const R = solids(ringView);
  return (
    <Base {...PISTON}>
      <P.Lathe axis="z" metal="aluminum" dim={0.42} profile={[[0, 0], [0, 93], [-3, CROWN_R], [-12, CROWN_R], [-12, 90], [-18, 90], [-18, CROWN_R], [-28, CROWN_R], [-28, 90], [-34, 90], [-34, CROWN_R], [-44, CROWN_R], [-44, 90], [-54, 90], [-54, CROWN_R], [-124, CROWN_R], [-124, 0]]} />
      <R.Lathe axis="z" dim={0.4} profile={[[-4, RING_R - 11], [-4, RING_R], [4, RING_R], [4, RING_R - 11]]} />
    </Base>
  );
}

// ---- timing-marks: the rotor from the left. x is across, z is up, and y is away from you.
export const ROTOR = { width: 420, height: 380 };
export const rotorView = view({ yaw: 9, tilt: 8, scale: 1, x: 200, y: 200 });
export const ROTOR_R = 130;
/** A point on the rotor's face, with the angle measured clockwise from the top. */
export const onRotor = (r: number, fromTop: number, y = 0) => rotorView.at(r * Math.sin(rad(fromTop)), y, r * Math.cos(rad(fromTop)));

export function TimingMarksBase() {
  const { Lathe } = solids(rotorView);
  return (
    <Base {...ROTOR}>
      <Lathe axis="y" metal="steel" profile={[[56, 0], [56, ROTOR_R], [4, ROTOR_R], [0, ROTOR_R - 4], [0, 74], [9, 68], [9, 0]]} />
      <Lathe axis="y" metal="steel" profile={[[9, 0], [9, 26], [-4, 26], [-8, 22], [-8, 0]]} />
    </Base>
  );
}

// ---- cam-sprocket-marks: x is across, z is up from the top face of the head, and y is away from you.
export const CAM_MARKS = { width: 640, height: 300 };
export const camView = view({ yaw: 0, tilt: 9, scale: 1, x: 320, y: 160 });
export const CAM_R = 104;

export function CamSprocketBase() {
  const { Lathe, Cut } = solids(camView);
  const { Box } = camView;
  return (
    <Base {...CAM_MARKS}>
      <Box center={[0, 50, -55]} size={[540, 80, 110]} metal="steel" />
      <Cut axis="y" outline={teeth(34, CAM_R, 9)} sections={[[-6, 1], [6, 1]]} holes={[ring(16)]} />
      <Lathe axis="y" profile={[[6, 0], [6, 16], [-16, 16], [-18, 14], [-18, 0]]} />
    </Base>
  );
}

// ---- valve-clearance: x is across, z is up, and y is away from you.
export const VALVE = { width: 640, height: 340 };
export const valveView = view({ yaw: -14, tilt: 12, scale: 1, x: 300, y: 340 });
/** Old page positions, so every part stays where it was. */
export const vp = (x: number, y: number, depth = 0): V3 => [x - 300, depth, 340 - y];

/** The middle of the rocker's shaft, and of the end that rides on the cam. */
export const ROCKER = { x: 290, y: 116 };
export const CAM_END = { x: 156, y: 130 };

export function ValveClearanceBase() {
  const { Lathe, Cut } = solids(valveView);
  const local = (pts: P2[]): P2[] => pts.map(([x, y]) => [x - 300, 340 - y]);
  const arc = (cx: number, cy: number, r: number, from: number, to: number, n = 20): P2[] => Array.from({ length: n + 1 }, (_x, i) => { const a = rad(from + ((to - from) * i) / n); return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; });
  const upright = (x: number, top: number, bottom: number, r: number, chamfer = 2) => (
    <Lathe axis="z" center={vp(x, bottom)} profile={[[0, 0], [0, r - chamfer], [chamfer, r], [bottom - top - chamfer, r], [bottom - top, r - chamfer], [bottom - top, 0]]} />
  );
  // The arm turns on its shaft, in the middle: the cam lifts one end, and the other end pushes down on the valve stem.
  const arm = [...arc(ROCKER.x, ROCKER.y, 34, 62, 118, 10), ...arc(CAM_END.x, CAM_END.y, 20, 82, 278), ...arc(ROCKER.x, ROCKER.y, 34, 242, 298, 10), ...arc(426, 126, 24, 222, 360, 8), ...arc(426, 126, 24, 0, 82, 8)];
  return (
    <Base {...VALVE}>
      <Lathe axis="y" center={vp(ROCKER.x, ROCKER.y)} profile={[[60, 0], [60, 17], [-16, 17], [-16, 0]]} />
      <Lathe axis="y" center={vp(CAM_END.x, CAM_END.y + 54)} profile={[[34, 0], [34, 34], [-20, 34], [-22, 32], [-22, 0]]} metal="iron" />
      {upright(426, 224, 332, 9)}
      {upright(426, 150, 212, 9)}
      <Cut axis="y" outline={local(arm)} sections={[[-18, 1], [18, 1]]} holes={[local(ring(17, ROCKER.x, ROCKER.y))]} metal="aluminum" smooth />
      <Lathe axis="y" center={vp(ROCKER.x, ROCKER.y)} profile={[[-18, 0], [-18, 17], [-34, 17], [-36, 15], [-36, 0]]} />
      <Cut axis="z" center={vp(426, 102)} outline={ring(19, 0, 0, 6)} sections={[[0, 1], [15, 1], [19, 0.9]]} metal="blue" />
      {upright(426, 62, 84, 9)}
    </Base>
  );
}

// ---- points-plate: x is across, z is up, and y is away from you.
export const POINTS = { width: 420, height: 360 };
export const plateView = view({ yaw: 7, tilt: 8, scale: 1, x: 212, y: 184 });
export const SETS: P2[] = [[-70, 50], [70, 50]];

export function PointsPlateBase() {
  const { Lathe, Cut } = solids(plateView);
  const slab: P2[] = [[-36, -16], [36, -16], [36, 16], [-36, 16]];
  return (
    <Base {...POINTS}>
      <Lathe axis="y" metal="aluminum" profile={[[14, 0], [14, 136], [2, 136], [0, 134], [0, 0]]} />
      {SETS.map(([x, z]) => <Cut key={x} axis="y" center={[x, 0, z]} outline={slab} sections={[[-9, 1], [0, 1]]} />)}
      <Lathe axis="y" profile={[[0, 0], [0, 17], [-18, 17], [-20, 15], [-20, 0]]} />
    </Base>
  );
}

// ---- slipper-height: boxes only, so it's drawn straight into the diagram. z is up from the top face of the head.
export const SLIPPERS = [{ x: 118, top: 44, ok: true }, { x: 360, top: 92, ok: false }, { x: 597, top: -32, ok: false }];
export const slipperView = (x: number) => view({ yaw: 0, tilt: 22, scale: 1, x, y: 216 });
export const SLIPPER_X = 44;

/** The head, cut open in front of the chain opening, with the slipper standing in it. */
export function SlipperInHead({ x, top, ok }: (typeof SLIPPERS)[number]) {
  const { Box, Face } = slipperView(x);
  const [w, d, h, slot] = [98, 50, 72, 15];
  const [l, r] = [SLIPPER_X - slot, SLIPPER_X + slot];
  return (
    <g>
      <Face points={[[l, 24, 0], [r, 24, 0], [r, 24, -h], [l, 24, -h]]} metal="iron" kind="side" />
      <Face points={[[l, 24, -h], [r, 24, -h], [r, 0, -h], [l, 0, -h]]} metal="iron" />
      <Face points={[[-w, 0, 0], [l, 0, 0], [l, 24, 0], [r, 24, 0], [r, 0, 0], [w, 0, 0], [w, d, 0], [-w, d, 0]]} metal="aluminum" />
      <Box center={[SLIPPER_X, 7, (top - h) / 2]} size={[13, 7, top + h]} metal={ok ? 'blue' : 'red'} />
      <Face points={[[-w, 0, 0], [l, 0, 0], [l, 0, -h], [-w, 0, -h]]} metal="aluminum" kind="side" />
      <Face points={[[r, 0, 0], [w, 0, 0], [w, 0, -h], [r, 0, -h]]} metal="aluminum" kind="side" />
    </g>
  );
}
