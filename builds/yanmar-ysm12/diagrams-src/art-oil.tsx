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

/** The cover is the same in both panels, so it's painted once. The spring, the ball, and the oil are drawn over it. */
export const REG = { width: 300, height: 206 };
/** One panel. x is from the cover's left side, z is up from the middle of the valve's bore, and the cut is at y = 0. */
export const V = {
  wide: 276, top: 58, bottom: -96, deep: 44,
  plug: 44, bore: 24, seat: 176, port: 190, portHalf: 10, passage: [208, 242] as const,
  drain: [104, 122] as const, ball: 15, shut: 178.8, open: 150,
};
export const regView = (x = 0, y = 0) => view({ yaw: 0, tilt: 18, scale: 1, x: x + 12, y: y + 78 });

/** A round hole cut in half along its length: dark at its edges, light in the middle. */
const Bore = ({ id, d }: { id: 'across' | 'up'; d: string }) => <path d={d} fill={`url(#bore-${id})`} {...INK} />;
const BoreDefs = () => (
  <defs>
    {(['across', 'up'] as const).map((id) => (
      <linearGradient key={id} id={`bore-${id}`} x1="0" y1="0" x2={id === 'up' ? 1 : 0} y2={id === 'up' ? 0 : 1}>
        <stop offset="0" stopColor="#4d5358" /><stop offset=".6" stopColor="#b9bebf" /><stop offset="1" stopColor="#868c8f" />
      </linearGradient>
    ))}
    <linearGradient id="cut" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#eceeee" /><stop offset="1" stopColor="#cdd2d3" /></linearGradient>
  </defs>
);

/** The side cover, cut through the passage, the valve's bore, and the hole to the pan, with the plug in the bore. */
function Cover() {
  const { at, Box, Round, circle } = regView();
  const flat = (pts: P2[]) => path(pts.map(([x, z]) => at(x, 0, z)));
  const mid = (V.passage[0] + V.passage[1]) / 2;
  const half = (V.passage[1] - V.passage[0]) / 2;
  return (
    <g>
      <Box center={[V.wide / 2, V.deep / 2, (V.top + V.bottom) / 2]} size={[V.wide, V.deep, V.top - V.bottom]} metal="aluminum" />
      <path d={flat([[0, V.bottom], [V.wide, V.bottom], [V.wide, V.top], [0, V.top]])} fill="url(#cut)" {...INK} />
      {/* the passage comes out through the top */}
      <path d={path(circle('z', [mid, 0, V.top], () => half).slice(0, 37))} fill="#4d5358" {...INK} />
      <Bore id="up" d={flat([[V.drain[0], V.bottom], [V.drain[1], V.bottom], [V.drain[1], -V.bore + 2], [V.drain[0], -V.bore + 2]])} />
      <Bore id="across" d={flat([[V.port - 2, -V.portHalf], [V.passage[0] + 4, -V.portHalf], [V.passage[0] + 4, V.portHalf], [V.port - 2, V.portHalf]])} />
      <Bore id="up" d={flat([[V.passage[0], V.bottom], [V.passage[1], V.bottom], [V.passage[1], V.top], [V.passage[0], V.top]])} />
      <Bore id="across" d={flat([[V.plug - 4, -V.bore], [V.seat, -V.bore], [V.port, -V.portHalf], [V.port, V.portHalf], [V.seat, V.bore], [V.plug - 4, V.bore]])} />
      <Round from={0} to={V.plug} r={V.bore} />
    </g>
  );
}

export const RegulatorBase = () => (
  <Base {...REG}>
    <BoreDefs />
    <Cover />
  </Base>
);
