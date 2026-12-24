import { MetalDefs, outline, path, type V3 } from '../../../scripts/diagram-art';
import { EXPLODED, EXPLODED_BEARING_Z, explodedView, FOUR_Y, fourView, GEAR_SEAT, LABELED, LABELED_MAINS, labeledView, MAINS, NOSE, ROD, ROD_TOP, rodView, THROW, THROWS } from './art-crank';
import { FRONT, FRONT_X, KEYS, frontView } from './art-front';
import { Arrow, Art, BEARING_TYPE, Diagram, Label, Leader, Num } from './kit';
import { Shaded } from './solids';

/** The dowels in the flywheel end of the crank. Only their near ends show past its edge. */
function Dowels({ v }: { v: typeof explodedView }) {
  const { Round } = v;
  return <Shaded>{[13, 0, -13].map((z) => <Round key={z} center={[0, -21 + Math.abs(z) / 4, z]} from={-14} to={-3} r={3.2} metal="black" />)}</Shaded>;
}

/** The line where a split bearing's two halves meet: along its side, then across its near end. */
function Split({ v, x, z = 0, r, bore }: { v: typeof explodedView; x: number; z?: number; r: number; bore: number }) {
  const [a, b, c] = [v.at(x - 18, -r, z), v.at(x + 18, -r, z), v.at(x + 18, -bore, z)];
  return <path d={`M${a.join()} L${b.join()} L${c.join()}`} fill="none" className="dg-splitline" />;
}

/** B1: Labeled crank with journals and main bearing positions. #3 sits inboard of the gears, #4 outboard. */
export function CrankLabeled() {
  const v = labeledView;
  const top = 24;
  const row = 300;
  const p = (x: number, y: number, z: number): [number, number] => { const q = v.at(x, y, z); return [q[0], q[1] + top]; };
  const mains = Object.entries(LABELED_MAINS);
  const pin = p(THROWS[3].x, 0, THROW + 18);
  const gears = p((GEAR_SEAT[0] + GEAR_SEAT[1]) / 2, 0, 48);
  const dowel = p(-14, -21, 0);
  return (
    <Diagram title="Labeled crank with journals and main bearing positions" height={390}>
      {() => (
        <>
          <g transform={`translate(0 ${top})`}>
            <Art id="crank-labeled" {...LABELED} />
            <Dowels v={v} />
            <Split v={v} x={LABELED_MAINS['#2']} r={27} bore={24} />
            {/* the seat between #3 and #4: crank gear, spacer, distributor gear, snap ring */}
            <path d={path(outline([...v.circle('x', [GEAR_SEAT[0] + 12, 0, 0], () => 42), ...v.circle('x', [GEAR_SEAT[1] - 16, 0, 0], () => 42)]))} className="dg-ghost" />
          </g>
          <Leader x1={dowel[0]} y1={dowel[1]} x2={24} y2={62} />
          <Label x={8} y={54} size="sm">dowels</Label>
          <Label x={gears[0]} y={gears[1] - 8} anchor="middle" size="sm" tone="muted">gears</Label>
          <Leader x1={pin[0]} y1={pin[1] + 4} x2={372} y2={42} />
          <Label x={378} y={40}>crank journals</Label>
          {mains.map(([n, x]) => {
            const [lx, ly] = p(x, 0, n === '#4' ? -25 : -27);
            return (
              <g key={n}>
                <Leader x1={lx} y1={ly - 5} x2={lx} y2={row - 18} />
                <Label x={lx} y={row} anchor="middle" weight="bold">{n}</Label>
                <Label x={lx} y={row + 19} anchor="middle" size="sm" tone="muted">{BEARING_TYPE[n]}</Label>
              </g>
            );
          })}
          <path d={`M36,${row + 28} v8 H562 v-8`} className="dg-bracket" />
          <Label x={299} y={row + 56} anchor="middle" weight="bold">main bearing positions</Label>
          <Label x={12} y={row + 56} tone="muted">flywheel end</Label>
          <Label x={628} y={row + 56} anchor="end" tone="muted">pulley end</Label>
        </>
      )}
    </Diagram>
  );
}

/**
 * B1: Exploded front of crank, in the order the B1 procedure installs the parts
 * and the parts list exploded view (fig. 34) shows them, flywheel side first:
 * #3 main bearing, crank gear on its key, spacer, distributor gear, snap ring,
 * #4 main bearing, slinger, then the pulley key.
 */
export const CRANK_FRONT_ORDER = [
  '#3 main bearing',
  'crank gear',
  'spacer',
  'distributor gear',
  'snap ring',
  '#4 main bearing',
  'slinger',
] as const;

export function CrankFront() {
  const { at, Box } = frontView;
  // How far each part reaches above and below the crank, to place its number and name clear of it.
  const reach = [42, 60, 27, 41, 25, 31, 66];
  const nose = at(...KEYS[1]);
  const key = at(...KEYS[0]);
  return (
    <Diagram title="Exploded front of crank" width={740} height={470}>
      {() => (
        <>
          <MetalDefs />
          <Art id="crank-front" {...FRONT} />
          {KEYS.map((k) => <Box key={k[0]} center={k} size={[30, 8, 8]} metal="blue" />)}
          {CRANK_FRONT_ORDER.map((name, i) => {
            const [nx, ny] = at(FRONT_X[i], 0, reach[i]);
            const [fx, fy] = at(FRONT_X[i], 0, -reach[i]);
            return (
              <g key={name}>
                <Num x={nx} y={ny - 26} n={String(i + 1)} />
                <Leader x1={fx} y1={fy - 4} x2={fx} y2={338 + (i % 2) * 20} />
                <Label x={fx} y={352 + (i % 2) * 20} anchor="middle" size="sm" weight="bold">{name}</Label>
              </g>
            );
          })}
          {[0, 5].map((i) => { const [x, y] = at(FRONT_X[i], 0, reach[i]); return <Label key={i} x={x} y={y - 44} anchor="middle" size="sm" tone="muted">full-circle</Label>; })}
          <Leader x1={key[0]} y1={key[1] - 6} x2={key[0] + 30} y2={58} />
          <Label x={key[0] + 34} y={54} size="sm">key</Label>
          <Leader x1={nose[0]} y1={nose[1] - 6} x2={nose[0] + 2} y2={150} />
          <Label x={nose[0] + 4} y={142} anchor="middle" size="sm">pulley key</Label>
          <Label x={14} y={226} size="sm" tone="muted">flywheel end</Label>
          <Label x={728} y={300} anchor="end" size="sm" tone="muted">pulley end</Label>

          <Num x={30} y={398} n="1" r={9} />
          <Label x={46} y={402} size="sm">dowel pin hole goes over the dowel pin, which is down, and is offset toward the flywheel</Label>
          <Num x={30} y={422} n="2" r={9} />
          <Label x={46} y={426} size="sm">timing marks facing the pulley side</Label>
          <Num x={350} y={422} n="6" r={9} />
          <Label x={366} y={426} size="sm">dowel pin hole must be offset toward the flywheel</Label>
          <Num x={30} y={446} n="7" r={9} />
          <Label x={46} y={450} size="sm">dish toward the pulley</Label>
        </>
      )}
    </Diagram>
  );
}

/** B2: Rod and cap orientation, tang position, numbers up. The rod lies as it does in the engine. */
export function RodOrientation() {
  const top = 56;
  const v = rodView;
  const p = (x: number, y: number, z: number): [number, number] => { const q = v.at(x, y, z); return [q[0], q[1] + top]; };
  /** The number stamped on the top of the big end, on each side of the joint. */
  const stamps = (w: typeof rodView, y = 0) => ([[-24, -9], [9, 24]] as const).map(([a, b]) => (
    <path key={a} d={path([[a, y - 9], [b, y - 9], [b, y + 9], [a, y + 9]].map(([x, q]) => w.at(x, q, ROD_TOP)))} className="dg-part dg-stamp" />
  ));
  const [cap, rod] = [p(-20, 0, ROD_TOP), p(16, 0, ROD_TOP)];
  // On the rod side of the joint, at the bottom of the bore.
  const tang: V3[] = [[1, -22, -38], [13, -22, -36], [13, -22, -49], [1, -22, -50]];
  const t = p(7, -22, -44);
  return (
    <Diagram title="Rod and cap orientation, tang position, numbers up" width={600} height={620}>
      {({ arrow }) => (
        <>
          <g transform={`translate(0 ${top})`}>
            <Art id="rod-orientation" {...ROD} />
            {stamps(v)}
            {FOUR_Y.map((y) => <g key={y}>{stamps(fourView, y)}</g>)}
            <path d={path(tang.map((q) => v.at(...q)))} className="dg-part dg-blue" />
          </g>
          <Arrow d={`M${(cap[0] + rod[0]) / 2},${cap[1] - 20} V46`} id={arrow} />
          <Label x={(cap[0] + rod[0]) / 2 + 12} y={56} weight="bold">numbers up</Label>
          <Leader x1={cap[0] - 2} y1={cap[1]} x2={92} y2={104} />
          <Label x={14} y={86} lines={['matching', 'numbers']} />
          <Label x={38} y={218} anchor="middle" tone="muted">cap</Label>
          <Label x={360} y={186} tone="muted">rod</Label>
          <Leader x1={t[0]} y1={t[1]} x2={226} y2={344} />
          <Label x={232} y={344} lines={['tangs at the bottom of the rod,', 'in the notch']} />
          <Label x={440} y={446} tone="muted">four rods</Label>
          <Label x={440} y={476} weight="bold" lines={['All rod numbers', 'on one side.']} />
        </>
      )}
    </Diagram>
  );
}

/**
 * Crank exploded view (front gears, main bearings, rods).
 * Flywheel end (dowels) left, pulley end right. #1 and #2 are lifted off their journals; #3
 * and #4 slide over the nose and are drawn there, with the gears between them
 * (parts list fig. 34). The nose parts are listed from the pulley end, with the numbers diagram 3 gives them.
 */
export const NOSE_FROM_PULLEY_END = [...CRANK_FRONT_ORDER].reverse() as (typeof CRANK_FRONT_ORDER)[number][];

export function CrankExploded() {
  const v = explodedView;
  const p = v.at;
  const down = (x: number, from: number, to: number) => `M${p(x, 0, from).join()} L${p(x, 0, to).join()}`;
  const dowel = p(-14, -21, -4);
  const b = EXPLODED_BEARING_Z;
  return (
    <Diagram title="Crank exploded view (front gears, main bearings, rods)" width={640} height={500}>
      {({ arrow }) => (
        <>
          <Art id="crank-exploded" {...EXPLODED} />
          <Dowels v={v} />
          <Split v={v} x={MAINS['#2']} z={b} r={29} bore={22} />
          {/* #1 and #2, over their journals */}
          {(['#1', '#2'] as const).map((n) => {
            const [x, y] = p(MAINS[n], 0, b + 31);
            return (
              <g key={n}>
                <Arrow d={down(MAINS[n], b - 34, 25)} id={arrow} />
                <Label x={x} y={y - 22} anchor="middle" size="sm" weight="bold">{n}</Label>
                <Label x={x - (n === '#1' ? 12 : 0)} y={y - 6} anchor="middle" size="sm" tone="muted">{BEARING_TYPE[n]}</Label>
              </g>
            );
          })}
          <Label x={196} y={40} anchor="middle" weight="bold">main bearings</Label>
          {THROWS.map((t) => <Arrow key={t.x} d={t.up ? down(t.x, 126, THROW + 24) : down(t.x, -90, -THROW - 24)} id={arrow} />)}
          <Label x={264} y={420} weight="bold">rods</Label>
          <Leader x1={dowel[0]} y1={dowel[1]} x2={30} y2={296} />
          <Label x={8} y={312} size="sm">dowels</Label>
          <Label x={8} y={336} size="sm" tone="muted">flywheel end</Label>
          <Label x={632} y={352} anchor="end" size="sm" tone="muted">pulley end</Label>

          {/* the nose: #3, gears, #4, and slinger */}
          <Label x={440} y={190} anchor="middle" weight="bold">front gears</Label>
          {NOSE.map((q, i) => { const [x, y] = p(q.x, 0, q.r); return <Num key={q.x} x={x} y={y - 14} n={String(i + 1)} r={10} />; })}
          {NOSE_FROM_PULLEY_END.map((name, k) => {
            const y = 350 + k * 21;
            return (
              <g key={name}>
                <Num x={398} y={y - 5} n={String(NOSE_FROM_PULLEY_END.length - k)} r={9} />
                <Label x={414} y={y} size="sm">{name}</Label>
                {name.startsWith('#') && <Label x={528} y={y} size="sm" tone="muted">{BEARING_TYPE[name.slice(0, 2)]}</Label>}
              </g>
            );
          })}
        </>
      )}
    </Diagram>
  );
}
