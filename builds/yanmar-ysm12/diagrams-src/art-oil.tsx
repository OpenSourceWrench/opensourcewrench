import { Base, fill, outline, path, view, type Metal, type V3 } from '../../../scripts/diagram-art';

type P2 = [number, number];
const INK = { stroke: '#1d2327', strokeWidth: 1.6, strokeLinejoin: 'round' as const };
/** The dark inside of a hole or a gap. */
const DARK = '#33393e';
const turn = (a: number, r: number): P2 => [r * Math.sin(a), r * Math.cos(a)];

/* ---------- The pump's rotors ---------- */

/** The rotors, from the outer rotor's center, with up as +y. The clearances are drawn far too big, to be seen. */
export const PUMP = {
  /** the pump body's outside and bore, and the outside of the outer rotor */
  body: 138, bore: 125, outer: 116,
  /** the outer rotor's groove, from its center */
  groove: 92,
  /** where the outer rotor's top tooth ends, and the inner rotor's top tooth */
  outerTip: 70, innerTip: 62,
  /** how far the inner rotor's center is below the outer rotor's */
  offset: 15,
  innerHole: 13,
};
const TOOTH = 30; // the outer rotor's teeth are round, this big, with their centers this far out:
const TOOTH_AT = PUMP.outerTip + TOOTH;
const GAP = (PUMP.outerTip - PUMP.innerTip) / 2;
const N = 240;

/** The inside of the outer rotor: five teeth, one of them at the top. */
export const outerInside: P2[] = (() => {
  const r = Array.from({ length: N }, (_x, i) => {
    const a = (i / N) * 2 * Math.PI;
    const near = Math.round((a / (2 * Math.PI)) * 5) * ((2 * Math.PI) / 5);
    const side = TOOTH_AT * Math.sin(a - near);
    return Math.abs(side) >= TOOTH ? PUMP.groove : Math.min(PUMP.groove, TOOTH_AT * Math.cos(a - near) - Math.sqrt(TOOTH ** 2 - side ** 2));
  });
  // Round the corners of the grooves.
  const span = Array.from({ length: 17 }, (_x, i) => i - 8);
  return r.map((x, i) => turn((i / N) * 2 * Math.PI, Math.min(x, span.reduce((s, d) => s + r[(i + d + N) % N], 0) / span.length)));
})();

/** The inner rotor: four teeth. One sits in the groove at the bottom, and the one at the top meets a tooth tip to tip. */
export const innerOutside: P2[] = (() => {
  const e = PUMP.offset - GAP;
  const center = (f: number): P2 => {
    const [ax, ay] = turn(f, TOOTH_AT);
    const [bx, by] = turn(5 * f, e);
    return [ax + bx, ay + by];
  };
  return Array.from({ length: N }, (_x, i) => {
    const f = (i / N) * 2 * Math.PI;
    const [x, y] = center(f);
    const [x2, y2] = center(f + 1e-4);
    const [x1, y1] = center(f - 1e-4);
    const len = Math.hypot(x2 - x1, y2 - y1);
    // inward from the track of the tooth's center, by the tooth and the gap
    const nx = -(y2 - y1) / len;
    const ny = (x2 - x1) / len;
    const s = nx * x + ny * y > 0 ? -1 : 1;
    return [x + s * nx * (TOOTH + GAP), y + s * ny * (TOOTH + GAP) - PUMP.offset];
  });
})();

/** A flat outline from the front, at (cx, cy). */
export const facePath = (pts: P2[], cx: number, cy: number, k = 1) => path(pts.map(([x, y]) => [cx + x * k, cy - y * k]));
const Disc = ({ c, r, metal }: { c: P2; r: number; metal: Metal }) => <circle cx={c[0]} cy={c[1]} r={r} fill={fill(metal, 'flat')} {...INK} />;

/* ---------- E1: the pump, three ways ---------- */

export const CHECKS = { width: 640, height: 440 };
/** 1 and 2: the pump from the front, with its lid off. */
export const FRONT_AT: P2 = [158, 214];

/** 3: the body and the rotors, cut in half and seen from the front and above. The cut is at y = 0. */
export const cut3 = view({ yaw: 0, tilt: 24, scale: 0.92, x: 484, y: 172 });
export const CUT3 = { body: 138, bore: 125, outer: 116, face: 66, rotors: 56, floor: 16 };

/** 4: the rotor shaft in its hole. The cover is cut at y = 0, and the shaft and the camshaft are whole. */
export const cut4 = view({ yaw: 24, tilt: 13, scale: 1, x: 398, y: 344 });
/** The shaft rests on the bottom of its hole, so all of the clearance is at the top. */
export const CUT4 = { cover: 24, hole: 32, shaft: 26, high: 72, from: -44, to: 96, tang: 118, cam: 146, slot: 24, camEnd: 212, camR: 38, slotHalf: 10 };

/** Where an outline crosses y = 0, left and right. */
const crossings = (pts: P2[]) => {
  const xs = pts.flatMap((p, i) => { const q = pts[(i + 1) % pts.length]; return p[1] > 0 !== q[1] > 0 ? [p[0] + ((q[0] - p[0]) * p[1]) / (p[1] - q[1])] : []; });
  return [Math.min(...xs), Math.max(...xs)];
};
const farHalf = (pts: P2[]) => {
  const [a, b] = crossings(pts);
  const top = pts.filter((p) => p[1] > 0).sort((p, q) => Math.atan2(q[1], q[0]) - Math.atan2(p[1], p[0]));
  return [[a, 0] as P2, ...top, [b, 0] as P2];
};
const arc = (r: number): P2[] => Array.from({ length: 61 }, (_x, i) => [-r * Math.cos((i / 60) * Math.PI), r * Math.sin((i / 60) * Math.PI)]);

function Cut3() {
  const { Face, at } = cut3;
  const c = CUT3;
  const up = (pts: P2[], z: number): V3[] => pts.map(([x, y]) => [x, y, z]);
  const wall = (x1: number, x2: number, z1: number, z2: number): V3[] => [[x1, 0, z1], [x2, 0, z1], [x2, 0, z2], [x1, 0, z2]];
  const flat = (pts: V3[]) => path(pts.map((p) => at(...p)));
  const [o1, o2] = crossings(outerInside);
  const [i1, i2] = crossings(innerOutside);
  return (
    <g>
      {/* the back half: the body's rim, the inside of its bore, and the tops of the rotors */}
      <Face points={up(arc(c.body), c.face)} metal="aluminum" />
      <path d={path(outline([...up(arc(c.bore), c.face), ...up(arc(c.bore), c.rotors)].map((p) => at(...p))))} fill={fill('aluminum', 'side')} {...INK} />
      <path d={flat(up(arc(c.bore), c.rotors))} fill={DARK} />
      <Face points={up(arc(c.outer), c.rotors)} metal="steel" />
      <path d={flat(up(farHalf(outerInside), c.rotors))} fill={DARK} {...INK} />
      <Face points={up(farHalf(innerOutside), c.rotors)} metal="iron" />
      {/* the cut: the rotors, then the body around them */}
      <path d={flat(wall(-c.bore, c.bore, c.floor, c.rotors))} fill={DARK} />
      <Face points={wall(-c.outer, o1, c.floor + 1, c.rotors)} metal="steel" kind="round" />
      <Face points={wall(o2, c.outer, c.floor + 1, c.rotors)} metal="steel" kind="round" />
      <Face points={wall(i1, i2, c.floor + 1, c.rotors)} metal="iron" kind="round" />
      <Face points={([[-c.body, c.face], [-c.bore, c.face], [-c.bore, c.floor], [c.bore, c.floor], [c.bore, c.face], [c.body, c.face], [c.body, 0], [-c.body, 0]] as P2[]).map(([x, z]) => [x, 0, z])} metal="aluminum" />
    </g>
  );
}

function Cut4() {
  const { Box, Face, Round, at } = cut4;
  const c = CUT4;
  const z = c.shaft - c.hole; // the shaft's center, resting on the bottom of the hole
  const flat = (pts: V3[]) => path(pts.map((p) => at(...p)));
  // half of the camshaft's end, above or below its slot
  const jaw = (s: 1 | -1) => {
    const a0 = Math.asin(c.slotHalf / c.camR);
    const edge: P2[] = Array.from({ length: 40 }, (_x, i) => { const a = a0 + (i / 39) * (Math.PI - 2 * a0); return [c.camR * Math.cos(a), s * c.camR * Math.sin(a)]; });
    const end = (x: number) => edge.map(([y, h]) => at(x, y, h + z));
    return <g key={s}><path d={path(outline([...end(c.cam), ...end(c.cam + c.slot)]))} fill={fill('steel', 'round')} {...INK} /><path d={path(end(c.cam))} fill={fill('steel', 'flat')} {...INK} /></g>;
  };
  return (
    <g>
      <Round center={[0, 0, z]} from={c.cam + c.slot} to={c.camEnd} r={c.camR} />
      {jaw(-1)}
      {jaw(1)}
      {/* the back half of the cover, with half of the hole in it */}
      <Box center={[0, 32, 0]} size={[c.cover * 2, 64, c.high * 2]} metal="aluminum" />
      <path d={flat(Array.from({ length: 41 }, (_x, i) => { const a = (i / 40) * Math.PI - Math.PI / 2; return [-c.cover, c.hole * Math.cos(a), c.hole * Math.sin(a)] as V3; }))} fill={DARK} {...INK} />
      <Face points={[[-c.cover, 0, -c.hole], [c.cover, 0, -c.hole], [c.cover, 0, c.hole], [-c.cover, 0, c.hole]]} metal="black" kind="side" />
      <Round center={[0, 0, z]} from={c.from} to={c.to} r={c.shaft} />
    </g>
  );
}

export function PumpChecksBase() {
  const [x, y] = FRONT_AT;
  return (
    <Base {...CHECKS}>
      <Disc c={FRONT_AT} r={PUMP.body} metal="aluminum" />
      <circle cx={x} cy={y} r={PUMP.bore} fill={DARK} {...INK} />
      <Disc c={FRONT_AT} r={PUMP.outer} metal="steel" />
      <path d={facePath(outerInside, x, y)} fill={DARK} {...INK} />
      <path d={facePath(innerOutside, x, y)} fill={fill('iron', 'flat')} {...INK} />
      <circle cx={x} cy={y + PUMP.offset} r={PUMP.innerHole} fill={DARK} {...INK} />
      <Cut3 />
      <Cut4 />
    </Base>
  );
}

/* ---------- E2: the regulator, shut and open ---------- */

/**
 * The regulator, cut at y = 0. x is from the left end of the valve's head, and z is up from the middle of the ball.
 * The valve is one hollow part: its head is outside the cover, and its thread screws into the cover's boss.
 */
export const V = {
  top: 58, bottom: -84, deep: 44, wall: [164, 276] as const, passage: [208, 242] as const,
  boss: 62, bossHalf: 46, chamber: 24, seat: 176, port: 190, portHalf: 10,
  head: 40, headDeep: 23, thread: 27, threadEnd: 120, hollow: 17.5, hollowEnd: 44, point: 29,
  drain: [31, 42] as const, ball: 15, shut: 178.8, open: 151,
};
export const regView = (x = 0, y = 0) => view({ yaw: 0, tilt: 18, scale: 1, x, y });
const both = (half: P2[]): P2[] => [...half, ...[...half].reverse().map(([x, z]): P2 => [x, -z])];
/** The bottom of the hollow, at x, where the drill's point left a cone. */
const coneAt = (x: number) => -(V.hollow * (x - V.point)) / (V.hollowEnd - V.point);
/** The hollow and the hole in the head, and the chamber and seat in the cover. `inset` keeps the oil off their edges. */
export const hollowShape = (i = 0): P2[] => [
  [V.point + i, 0], [V.hollowEnd + i / 2, V.hollow - i], [V.threadEnd, V.hollow - i], [V.threadEnd, i - V.hollow], [V.hollowEnd, i - V.hollow],
  [V.drain[1] - i, coneAt(V.drain[1])], [V.drain[1] - i, i - V.head], [V.drain[0] + i, i - V.head], [V.drain[0] + i, coneAt(V.drain[0])],
];
export const chamberShape = (i = 0): P2[] => both([[V.threadEnd, V.chamber - i], [V.seat, V.chamber - i], [V.port, V.portHalf - i], [V.passage[0] + i, V.portHalf - i]]);
export const passageShape = (i = 0): P2[] => [[V.passage[0] + i, V.bottom + i], [V.passage[1] - i, V.bottom + i], [V.passage[1] - i, V.top], [V.passage[0] + i, V.top]];

/** The side cover and the regulator valve, without the spring, the ball, and the oil. The <svg> needs <MetalDefs />, and `RegulatorDefs` once. */
export function RegulatorBody({ x, y }: { x: number; y: number }) {
  const { at, Box, circle } = regView(x, y);
  const flat = (pts: P2[]) => path(pts.map(([a, z]) => at(a, 0, z)));
  const mid = (V.passage[0] + V.passage[1]) / 2;
  const [w1, w2] = V.wall;
  // the thread, as a saw edge that the valve and the cover share
  const thread: P2[] = Array.from({ length: 19 }, (_x, i) => [V.boss + 3 + i * 3, V.thread + (i % 2 ? 2 : -2)]);
  return (
    <g>
      <Box center={[(w1 + w2) / 2, V.deep / 2, (V.top + V.bottom) / 2]} size={[w2 - w1, V.deep, V.top - V.bottom]} metal="aluminum" />
      <Box center={[(V.boss + w1) / 2, V.deep / 2, 0]} size={[w1 - V.boss, V.deep, V.bossHalf * 2]} metal="aluminum" />
      <Box center={[V.boss / 2, V.headDeep / 2, 0]} size={[V.boss, V.headDeep, V.head * 2]} metal="steel" />
      <path d={path(circle('z', [mid, 0, V.top], () => mid - V.passage[0]).slice(0, 37))} fill="#4d5358" {...INK} />
      {/* the cover's cut face, with its boss */}
      <path d={flat([[V.boss, V.bossHalf], [w1, V.bossHalf], [w1, V.top], [w2, V.top], [w2, V.bottom], [w1, V.bottom], [w1, -V.bossHalf], [V.boss, -V.bossHalf]])} fill="url(#m-cover-cut)" {...INK} />
      <path d={flat(passageShape())} fill="url(#m-bore-up)" {...INK} />
      <path d={flat(both([[V.threadEnd - 6, V.chamber], ...chamberShape().slice(1, 4)]))} fill="url(#m-bore-across)" {...INK} />
      <path d={flat([[V.passage[0] - 1.5, V.portHalf - 0.8], [V.passage[0] + 1.5, V.portHalf - 0.8], [V.passage[0] + 1.5, 0.8 - V.portHalf], [V.passage[0] - 1.5, 0.8 - V.portHalf]])} fill="#8d9396" />
      {/* the valve's cut face: its head against the boss, and its thread in it */}
      <path d={flat(both([[0, V.head], [V.boss, V.head], [V.boss, V.thread - 2], ...thread, [V.threadEnd, V.thread - 2]]))} fill="url(#m-valve-cut)" {...INK} />
      <path d={flat(hollowShape())} fill="url(#m-bore-across)" {...INK} />
    </g>
  );
}
export const RegulatorDefs = () => (
  <defs>
    {([['m-bore-across', 0, 1], ['m-bore-up', 1, 0]] as const).map(([id, x2, y2]) => (
      <linearGradient key={id} id={id} x1="0" y1="0" x2={x2} y2={y2}><stop offset="0" stopColor="#4d5358" /><stop offset=".6" stopColor="#b9bebf" /><stop offset="1" stopColor="#868c8f" /></linearGradient>
    ))}
    <linearGradient id="m-cover-cut" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f0f1f0" /><stop offset="1" stopColor="#ccd1d1" /></linearGradient>
    <linearGradient id="m-valve-cut" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c3ced8" /><stop offset="1" stopColor="#8b99a6" /></linearGradient>
  </defs>
);
