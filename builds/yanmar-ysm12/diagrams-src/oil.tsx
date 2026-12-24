import { fill, MetalDefs, path, type V3 } from '../../../scripts/diagram-art';
import { chamberShape, CHECKS, CUT3, cut3, CUT4, cut4, FRONT_AT, hollowShape, passageShape, PUMP, RegulatorBody, RegulatorDefs, regView, V } from './art-oil';
import { Ball, BallDefs, Icon, Spring, type IconName } from './icons';
import { Arrow, Art, Diagram, Label, Leader, Num, R, Tag } from './kit';

const LINE = 18;
/** How tall a box is with n lines of text. */
const boxH = (n: number) => 20 + n * LINE;

/** A box with a picture of its part on the left, and one or more lines of text. */
function Box({ cx, y, w, lines, icon, tone, h = boxH(Math.max(lines.length, icon ? 2 : 1)) }: { cx: number; y: number; w: number; h?: number; lines: string[]; icon?: IconName; tone?: 'hl' | 'callout' }) {
  const cls = tone === 'hl' ? 'dg-part dg-hl' : tone === 'callout' ? 'dg-part dg-callout' : 'dg-part dg-card';
  const left = cx - w / 2;
  const first = y + h / 2 - ((lines.length - 1) * LINE) / 2 + 5.5;
  return (
    <>
      <R x={left} y={y} width={w} height={h} rx={6} className={cls} />
      {icon && <Icon x={left + 27} y={y + h / 2} name={icon} />}
      {icon ? <Label x={left + 53} y={first} size="sm" lines={lines} /> : <Label x={cx} y={first} anchor="middle" size="sm" lines={lines} />}
    </>
  );
}

/** Category E: where the oil goes, after the manual's chart on p.6-2. */
export function OilPath() {
  const A = 87;
  const B = 259;
  const M = 431;
  const G = 640;
  const w = 160;
  const pipe = (A + B) / 2;
  const bar = 122;
  const row = [152, 238, 324, 410]; // the tops of the boxes
  const two = boxH(2);
  const pan = 518; // the pan's rim
  const oil = pan + 14; // the top of the oil in it
  return (
    <Diagram title="Where the oil goes, from the pan through the pump, filter, and regulator to the bearings and the rocker arms" width={730} height={616}>
      {({ arrowBlue }) => {
        const go = (d: string) => <Arrow d={d} id={arrowBlue} className="dg-oil-line" />;
        const back = (d: string) => <Arrow d={d} id={arrowBlue} className="dg-oil-line dg-oil-back" />;
        return (
          <>
            <MetalDefs />
            <BallDefs />
            {/* the oil pan, with oil in it */}
            <path d={`M10,${pan} H22 V${oil + 42} Q22,${oil + 46} 26,${oil + 46} H704 Q708,${oil + 46} 708,${oil + 42} V${pan} H720 V${oil + 46} Q720,${oil + 57} 709,${oil + 57} H21 Q10,${oil + 57} 10,${oil + 46} z`} fill={fill('aluminum', 'side')} stroke="#1d2327" strokeWidth={1.5} />
            <path d={`M22.8,${oil} H707.2 V${oil + 42} Q707.2,${oil + 45.2} 704,${oil + 45.2} H26 Q22.8,${oil + 45.2} 22.8,${oil + 42} z`} className="dg-oil" />
            <path d={`M22.8,${oil} H707.2`} className="dg-oil-line" />
            <Label x={365} y={oil + 30} anchor="middle" weight="bold">oil pan</Label>

            {/* from the pan up: suction pipe, pump, filter, and regulator */}
            {go(`M${M},${oil + 20} V${row[3] + two + 1}`)}
            <Box cx={M} y={row[3]} w={w} icon="suction" lines={['suction pipe']} />
            {go(`M${M},${row[3]} V${row[2] + two + 1}`)}
            <Box cx={M} y={row[2]} w={w} icon="pump" lines={['oil pump']} tone="hl" />
            {go(`M${M},${row[2]} V${row[1] + two + 1}`)}
            <Box cx={M} y={row[1]} w={w} icon="filter" lines={['oil filter']} tone="hl" />
            {go(`M${M},${row[1]} V${row[0] + two + 9}`)}
            <Box cx={M} y={row[0]} w={w} icon="regulator" lines={['pressure', 'regulator', 'valve']} h={two + 8} tone="hl" />

            {/* the regulator's extra oil */}
            {back(`M${M + w / 2},${row[0] + 30} H533 V${oil - 1}`)}
            <Label x={543} y={430} size="sm" tone="blue" lines={['extra oil goes', 'back to the pan']} />

            {/* the oil after the regulator: the sender reads it, and one bar takes it the three ways it goes */}
            {go(`M${M},${row[0]} V${20 + boxH(1) + 1}`)}
            <Box cx={M} y={20} w={176} lines={['oil pressure sender']} />
            <path d={`M${pipe},${bar} H${G}`} className="dg-oil-line" />
            <circle cx={M} cy={bar} r={4.5} fill="#1d5fa6" />

            {/* external oil pipe: rocker arms and flywheel end bearing */}
            {go(`M${pipe + 0.01},${bar} V${row[0] - 1}`)}
            <Box cx={pipe} y={row[0]} w={176} icon="pipe" lines={['external', 'oil pipe']} />
            <path d={`M${pipe},${row[0] + two} V${row[0] + two + 11}`} className="dg-oil-line" />
            {[A, B].map((x) => <g key={x}>{go(`M${pipe},${row[0] + two + 11} H${x} V${row[1] - 1}`)}</g>)}

            <Box cx={A} y={row[1]} w={w} icon="rockerShaft" lines={['rocker arm', 'shaft']} />
            {go(`M${A},${row[1] + two} V${row[2] - 1}`)}
            <Box cx={A} y={row[2]} w={w} icon="pushRods" lines={['push rods', 'and valves']} />
            {go(`M${A},${row[2] + two} V${row[3] - 1}`)}
            <Box cx={A} y={row[3]} w={w} icon="cam" lines={['tappets', 'and cam']} />
            {back(`M${A},${row[3] + two} V${oil - 1}`)}

            <Box cx={B} y={row[1]} w={w} icon="ring" lines={['flywheel end', 'main bearing']} />
            {go(`M${B},${row[1] + two} V${row[2] - 1}`)}
            <Box cx={B} y={row[2]} w={w} icon="halves" lines={['crank pin', 'bearing']} />
            {go(`M${B},${row[2] + two} V${row[3] - 1}`)}
            <Box cx={B} y={row[3]} w={w} icon="piston" lines={['splashes the', 'piston, rings,', 'and cylinder']} h={boxH(3)} />
            {back(`M${B},${row[3] + boxH(3)} V${oil - 1}`)}

            {/* drillings in the side cover and block: gear end bearing */}
            {go(`M${G},${bar} V${row[0] - 1}`)}
            <Label x={G - 68} y={92} size="sm" tone="muted" lines={['drillings in', 'the side cover']} />
            <Box cx={G} y={row[0]} w={164} icon="ring" lines={['gear end', 'main bearing']} />
            {go(`M${G},${row[0] + two} V${row[1] - 1}`)}
            <Box cx={G} y={row[1]} w={164} icon="gears" lines={['splashes the', 'P.T.O. shaft', 'bearing, the', 'gears, and the', 'fuel pump']} h={boxH(5)} />
            {back(`M${G + 44},${row[1] + boxH(5)} V${oil - 1}`)}

            <Label x={10} y={32} size="sm" tone="muted" lines={['Solid lines are oil under pressure;', 'dashed lines drain back to the oil pan.']} />
          </>
        );
      }}
    </Diagram>
  );
}

/** Category E: what to check when the oil pressure is low, cheapest first, from the manual's tables on p.11-23 and p.13-14. */
export const LOW_PRESSURE_CHECKS = [
  'the oil itself: grade, fuel in it, or too hot',
  'leaks in the oil pipes and fittings',
  'a clogged oil filter',
  'the pressure regulator valve',
  'oil pump clearances',
  'bearing clearances',
  'gas leaking into the crankcase',
] as const;

const CHECK_ICONS: IconName[] = ['dipstick', 'gauge', 'oil', 'leak', 'filter', 'regulator', 'pump', 'ring', 'piston'];

export function LowOilPressure() {
  const x = 48;
  const w = 356;
  const h = 46;
  const row = (i: number) => 156 + i * 64 + (i > 1 ? 8 : 0); // room for "if it's low"
  const mid = x + w / 2;
  return (
    <Diagram title="Low oil pressure: what to check, cheapest first" width={640} height={744}>
      {({ arrow }) => (
        <>
          <MetalDefs />
          <BallDefs />
          <Box cx={mid} y={12} w={w} lines={['the oil pressure lamp is on', 'with the engine running']} tone="callout" />
          <Arrow d={`M${mid},${12 + boxH(2)} V88`} id={arrow} />
          <Tag x={mid} y={108} kind="stop" text="STOP" anchor="middle" />
          <Label x={mid + 38} y={109} size="sm" weight="bold">stop the engine</Label>
          <Arrow d={`M${mid},117 V${row(0) - 2}`} id={arrow} />
          <Label x={436} y={34} size="sm" tone="muted" lines={['what to check,', 'cheapest first']} />

          {['oil level on the dipstick', 'measure the pressure with a test gauge', ...LOW_PRESSURE_CHECKS].map((t, i) => (
            <g key={t}>
              <Num x={22} y={row(i) + h / 2} n={String(i + 1)} r={15} />
              <R x={x} y={row(i)} width={w} height={h} rx={6} className="dg-part dg-card" />
              <Icon x={x + 28} y={row(i) + h / 2} name={CHECK_ICONS[i]} />
              <Label x={x + 58} y={row(i) + h / 2 + 5.5} size="sm">{t}</Label>
              {i < 8 && <Arrow d={`M${mid},${row(i) + h} V${row(i + 1) - 2}`} id={arrow} />}
            </g>
          ))}

          {/* the two early ways out */}
          <Arrow d={`M${x + w},${row(0) + h / 2} H433`} id={arrow} />
          <Box cx={533} y={row(0) + h / 2 - boxH(2) / 2} w={196} lines={["if it's low,", 'add oil and find the leak']} />
          <Arrow d={`M${x + w},${row(1) + h / 2} H433`} id={arrow} />
          <Box cx={533} y={row(1) + h / 2 - 28} w={196} lines={["if it's normal,", 'check the oil pressure', 'switch and its wiring']} />
          <Label x={mid + 12} y={row(2) - 8} size="sm" tone="muted">if it's low</Label>
        </>
      )}
    </Diagram>
  );
}

type P2 = [number, number];
/** An arrow with a white edge, so it shows on metal. It ends at `to`. */
function Dim({ from, to }: { from: P2; to: P2 }) {
  const d = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [ux, uy] = [(to[0] - from[0]) / d, (to[1] - from[1]) / d];
  const back = (k: number, side = 0): P2 => [to[0] - ux * k - uy * side, to[1] - uy * k + ux * side];
  const line = `M${from.map((n) => n.toFixed(1)).join(',')} L${back(8).map((n) => n.toFixed(1)).join(',')}`;
  const head = path([to, back(10, 4.5), back(10, -4.5)]);
  return (
    <g>
      <path d={line} className="dg-halo" /><path d={head} className="dg-halo" style={{ strokeWidth: 3 }} />
      <path d={line} className="dg-dimline" /><path d={head} className="dg-dimhead" />
    </g>
  );
}
/** One clearance: its number, and two arrows that point at the gap from each side of it. `a` and `b` are the gap's two edges. */
function Clearance({ n, a, b, out, inside = 30 }: { n: string; a: P2; b: P2; out: number; inside?: number }) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uy] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const start: P2 = [a[0] - ux * out, a[1] - uy * out];
  return (
    <g>
      <Dim from={start} to={a} />
      <Dim from={[b[0] + ux * inside, b[1] + uy * inside]} to={b} />
      <Num x={start[0]} y={start[1]} n={n} r={14} />
    </g>
  );
}

/** E1: the four oil pump checks, numbered as in the step. The art is under everything, and each red gap is drawn from the art's own sizes. */
export function OilPumpChecks() {
  const top = 24; // the art's top edge
  const [fx, fy] = [FRONT_AT[0], FRONT_AT[1] + top];
  const polar = (deg: number, r: number): P2 => [fx + r * Math.sin((deg * Math.PI) / 180), fy - r * Math.cos((deg * Math.PI) / 180)];
  const p3 = (...p: V3): P2 => { const [x, y] = cut3.at(...p); return [x, y + top]; };
  const p4 = (...p: V3): P2 => { const [x, y] = cut4.at(...p); return [x, y + top]; };
  const flat = (at: typeof p3, pts: V3[]) => path(pts.map((p) => at(...p)));
  const wedge = [-9, -6, -3, 0, 3, 6, 9];
  const one = 52; // where check 1 is, in degrees from the top
  const z = CUT4.shaft - CUT4.hole; // the shaft's center, resting on the bottom of its hole
  // the top edge of the shaft as you see it, straight below the edge of the hole
  const holeTop = p4(0, 0, CUT4.hole);
  const [ax, ay] = p4(0, 0, z);
  const [bx, by] = p4(10, 0, z);
  const slope = (by - ay) / (bx - ax);
  const shaftTop = (x: number): P2 => [x, ay + slope * (x - ax) - CUT4.shaft * Math.hypot(1, slope)];
  const holeEdge = (x: number): P2 => [x, holeTop[1] + slope * (x - holeTop[0])];
  const tangEnd = cut4.circle('x', [CUT4.to, 0, z], () => CUT4.shaft).map(([x, y]) => [x, y + top] as P2);
  const names = 446;
  return (
    <Diagram title="The oil pump's four clearance checks" width={CHECKS.width} height={492}>
      {() => (
        <>
          <MetalDefs />
          <Art id="oil-pump-checks" y={top} {...CHECKS} />

          {/* 1 and 2: from the front, with the lid off */}
          <path d={path([...wedge.map((d) => polar(one + d, PUMP.bore)), ...[...wedge].reverse().map((d) => polar(one + d, PUMP.outer))])} className="dg-gap" />
          <Clearance n="1" a={polar(one, PUMP.bore)} b={polar(one, PUMP.outer)} out={52} />
          <rect x={fx - 9} y={fy - PUMP.outerTip} width={18} height={PUMP.outerTip - PUMP.innerTip} className="dg-gap" />
          <Clearance n="2" a={[fx, fy - PUMP.outerTip]} b={[fx, fy - PUMP.innerTip]} out={112} />
          <Leader x1={polar(222, 131)[0]} y1={polar(222, 131)[1]} x2={52} y2={names - 16} />
          <Label x={10} y={names} size="sm" weight="bold">pump body</Label>
          <Leader x1={fx} y1={fy + 62} x2={fx} y2={names - 16} />
          <Label x={fx} y={names} anchor="middle" size="sm" weight="bold">inner rotor</Label>
          <Leader x1={polar(140, 104)[0]} y1={polar(140, 104)[1]} x2={260} y2={names - 16} />
          <Label x={220} y={names} size="sm" weight="bold">outer rotor</Label>

          {/* 3: the rotors' side clearance, under a straightedge */}
          <path d={flat(p3, [[42, 0, CUT3.rotors], [72, 0, CUT3.rotors], [72, 0, CUT3.face], [42, 0, CUT3.face]])} className="dg-gap" />
          <g transform={`translate(0 ${top})`}>
            <cut3.Box center={[-28, -16, (CUT3.face + CUT3.rotors) / 2]} size={[24, 60, CUT3.face - CUT3.rotors]} metal="paper" />
            <cut3.Box center={[0, 0, CUT3.face + 7]} size={[304, 5, 14]} metal="blue" />
          </g>
          <Clearance n="3" a={p3(57, 0, CUT3.face)} b={p3(57, 0, CUT3.rotors)} out={82} inside={26} />
          <Leader x1={p3(-146, 0, CUT3.face + 7)[0]} y1={p3(0, 0, CUT3.face + 7)[1]} x2={376} y2={62} />
          <Label x={340} y={54} size="sm" weight="bold">straightedge</Label>
          <Leader x1={p3(-28, -45, 60)[0]} y1={p3(-28, -45, 60)[1]} x2={430} y2={220} />
          <Label x={366} y={236} size="sm" weight="bold">feeler gauge</Label>
          <Leader x1={p3(24, 0, 28)[0]} y1={p3(24, 0, 28)[1]} x2={528} y2={220} />
          <Label x={506} y={236} size="sm" weight="bold">rotors</Label>

          {/* 4: the rotor shaft in its hole in the side cover, driven by the camshaft */}
          <path d={path([holeEdge(ax - 8), holeEdge(ax + 12), shaftTop(ax + 12), shaftTop(ax - 8)])} className="dg-gap" />
          <Clearance n="4" a={holeEdge(ax + 2)} b={shaftTop(ax + 2)} out={76} inside={28} />
          <Leader x1={holeEdge(ax + 18)[0]} y1={(holeEdge(ax + 18)[1] + shaftTop(ax + 18)[1]) / 2} x2={452} y2={300} />
          <Label x={434} y={274} size="sm" weight="bold" lines={['hole in the', 'side cover']} />
          <clipPath id="tang"><path clipRule="evenodd" d={`M0,0 H640 V492 H0 z ${path(tangEnd)}`} /></clipPath>
          <g clipPath="url(#tang)"><g transform={`translate(0 ${top})`}>
            <cut4.Box center={[(CUT4.to + CUT4.tang) / 2, 0, z]} size={[CUT4.tang - CUT4.to, 40, CUT4.slotHalf * 2 - 3]} metal="blue" />
          </g></g>
          <path d={`M${p4(CUT4.tang + 3, 0, z)} L${p4(CUT4.cam - 1, 0, z)}`} className="dg-axis" />
          <Leader x1={p4(62, -20, z - 12)[0]} y1={p4(62, -20, z - 12)[1]} x2={470} y2={430} />
          <Label x={431} y={names} size="sm" weight="bold">rotor shaft</Label>
          <Leader x1={p4(CUT4.cam + 2, -26, z)[0]} y1={p4(CUT4.cam + 2, -26, z)[1]} x2={566} y2={430} />
          <Label x={630} y={names} anchor="end" size="sm" lines={['slot in the end', 'of the camshaft']} />
        </>
      )}
    </Diagram>
  );
}

/** E2: the pressure regulator valve, shut and open, after the manual's figure on p.6-7. */
export function OilRegulator() {
  const axis = 178; // the middle of the ball
  const X = [20, 344];
  const passage = (V.passage[0] + V.passage[1]) / 2;
  const drain = (V.drain[0] + V.drain[1]) / 2;
  const at = (panel: number, x: number, z = 0): P2 => regView(X[panel], axis).at(x, 0, z);
  const bottom = at(0, 0, V.bottom)[1];
  const panel = (n: 0 | 1, ids: { arrowBlue: string }) => {
    const open = n === 1;
    const ball = open ? V.open : V.shut;
    const flat = (pts: P2[]) => path(pts.map(([x, z]) => at(n, x, z)));
    const d = (x: number, z: number) => at(n, x, z).map((v) => v.toFixed(1)).join(',');
    const px = at(n, passage)[0];
    // around the ball on one side, and back to the middle of the spring
    const around = (s: 1 | -1) => `M${d(V.port, 0)} C${d(V.port - 8, 0)} ${d(V.seat + 1, s * 19)} ${d(ball + 6, s * 19.5)} C${d(ball - 15, s * 20)} ${d(ball - 20, s * 3)} ${d(ball - 40, 0)}`;
    return (
      <g key={n}>
        <RegulatorBody x={X[n]} y={axis} />
        {/* the oil: up the passage and against the ball, and past it into the hollow valve once it's open */}
        <path d={flat(passageShape(1.2))} className="dg-oil" />
        {open ? (
          <><path d={flat(chamberShape(1.2))} className="dg-oil" /><path d={flat(hollowShape(1.2))} className="dg-oil" /></>
        ) : (
          <path d={flat([[V.port, V.portHalf - 1.2], [V.passage[0] + 1.2, V.portHalf - 1.2], [V.passage[0] + 1.2, 1.2 - V.portHalf], [V.port, 1.2 - V.portHalf]])} className="dg-oil" />
        )}
        <Spring x1={at(n, V.hollowEnd + 1)[0]} x2={at(n, ball - 10)[0]} y={axis} r={12.5} turns={9} wire={3.2} />
        <Ball x={at(n, ball)[0]} y={axis} r={V.ball} />
        <Arrow d={`M${px},${bottom + 28} V72`} id={ids.arrowBlue} className="dg-oil-line" />
        {open && (
          <>
            <path d={`M${d(passage, 0)} L${d(V.port, 0)}`} className="dg-oil-line dg-oil-back" />
            <path d={around(1)} className="dg-oil-line dg-oil-back" />
            <path d={around(-1)} className="dg-oil-line dg-oil-back" />
            <Arrow d={`M${d(ball - 40, 0)} L${d(drain + 8, 0)} Q${d(drain, 0)} ${d(drain, -9)} V${bottom + 28}`} id={ids.arrowBlue} className="dg-oil-line dg-oil-back" />
            <Label x={at(n, 0)[0] - 8} y={bottom + 46} size="sm" tone="blue">to the oil pan</Label>
          </>
        )}
        <Label x={px} y={62} anchor="middle" size="sm" tone="blue">to the bearings</Label>
        <Label x={px} y={bottom + 46} anchor="middle" size="sm" tone="blue">from the oil filter</Label>
      </g>
    );
  };
  const lead = (n: number, x: number, z: number, x2: number, y2: number) => <Leader x1={at(n, x, z)[0]} y1={at(n, x, z)[1]} x2={at(n, x2)[0]} y2={y2} />;
  return (
    <Diagram title="The pressure regulator valve: shut below the set pressure, open above it" width={640} height={362}>
      {(ids) => (
        <>
          <MetalDefs />
          <BallDefs />
          <RegulatorDefs />
          {panel(0, ids)}
          {panel(1, ids)}
          <Label x={X[0] + 138} y={24} anchor="middle" weight="bold">below the set pressure</Label>
          <Label x={X[1] + 138} y={24} anchor="middle" weight="bold">above the set pressure</Label>
          {lead(0, 20, 28, 20, 72)}
          <Label x={X[0] - 10} y={64} size="sm" weight="bold">regulator valve</Label>
          {lead(0, 91, 9, 91, 100)}
          <Label x={at(0, 91)[0]} y={94} anchor="middle" size="sm" weight="bold">spring</Label>
          {lead(0, V.shut - 3, 8, 164, 100)}
          <Label x={at(0, 158)[0]} y={94} anchor="middle" size="sm" weight="bold">steel ball</Label>
          {lead(1, 100, 37, 84, 100)}
          <Label x={at(1, 80)[0]} y={94} anchor="middle" size="sm" weight="bold">side cover</Label>
          <Label x={X[0] - 8} y={346} size="sm" tone="muted">the ball is held on its seat by the spring</Label>
          <Label x={X[1] - 8} y={346} size="sm" tone="muted">the ball lifts off its seat</Label>
        </>
      )}
    </Diagram>
  );
}
